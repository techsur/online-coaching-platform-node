import { queryPlatform, queryTenant } from "../app/postgres";
import type {
  Course,
  CourseGoal,
  CourseType,
  CourseVisibility,
  CreateCourseInput,
  UpdateCourseInput,
} from "../domain/course";
import type { CourseGovernancePolicy } from "../domain/course-governance";
import { findCourseGovernancePolicy } from "./course-governance-repository";

interface CourseRow {
  id: string;
  title: string;
  subtitle: string | null;
  summary: string | null;
  description: string | null;
  educator_name: string | null;
  timetable_text: string | null;
  course_type: string;
  visibility: string;
  goal: string | null;
  price_inr: number | string;
  is_free: boolean | null;
  is_enrolled: boolean | null;
  landing_url: string | null;
  badge: string | null;
}

interface CourseGoalRow {
  goal: string | null;
  course_count: number | string;
}

interface TenantSlugRow {
  slug: string;
}

function normalizeCourseType(value: string | null | undefined): CourseType {
  if (value === "recorded" || value === "live" || value === "hybrid" || value === "test_series") {
    return value;
  }

  return "recorded";
}

function normalizeVisibility(value: string | null | undefined, isFree: boolean): CourseVisibility {
  if (value === "public" || value === "batch" || value === "paid") {
    return value;
  }

  return isFree ? "public" : "paid";
}

function formatPriceLabel(priceInr: number, isFree: boolean): string {
  if (isFree || priceInr <= 0) {
    return "Free";
  }

  return `INR ${priceInr.toLocaleString("en-IN")}`;
}

function parsePriceInr(input: Pick<CreateCourseInput, "priceLabel" | "priceInr" | "isFree">): number {
  if (input.isFree) {
    return 0;
  }

  if (typeof input.priceInr === "number" && Number.isFinite(input.priceInr)) {
    return Math.max(0, Math.round(input.priceInr));
  }

  const digits = String(input.priceLabel ?? "").replace(/[^\d]/g, "");
  const parsed = Number(digits);
  return Number.isFinite(parsed) ? parsed : 0;
}

function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    || "course";
}

function cleanOptionalText(value: string | null | undefined): string | null {
  const normalized = value?.trim();
  return normalized ? normalized : null;
}

function isGoalAllowed(governance: CourseGovernancePolicy, goal: string): boolean {
  return !governance.restrictGoals || governance.allowedGoals.includes(goal);
}

function isCourseTypeAllowed(governance: CourseGovernancePolicy, courseType: CourseType): boolean {
  return !governance.restrictCourseTypes || governance.allowedCourseTypes.includes(courseType);
}

function isVisibilityAllowed(governance: CourseGovernancePolicy, visibility: CourseVisibility): boolean {
  return !governance.restrictVisibilities || governance.allowedVisibilities.includes(visibility);
}

async function requireCourseGovernancePolicy(tenantSlug: string): Promise<CourseGovernancePolicy> {
  const governance = await findCourseGovernancePolicy(tenantSlug);
  if (!governance) {
    throw new Error("Tenant course governance not found.");
  }

  return governance;
}

function assertCourseManagementEnabled(governance: CourseGovernancePolicy): void {
  if (!governance.canManageCourses) {
    throw new Error(`Course management is disabled for the ${governance.subscriptionLabel}.`);
  }
}

function assertCourseQuota(governance: CourseGovernancePolicy): void {
  if (governance.maxCourses !== null && governance.maxCourses !== undefined && governance.currentCourseCount >= governance.maxCourses) {
    throw new Error(`Course limit reached for the ${governance.subscriptionLabel}. Upgrade or expand the subscription to add more courses.`);
  }
}

function assertGoalPermission(governance: CourseGovernancePolicy, goal: string): void {
  if (!isGoalAllowed(governance, goal)) {
    throw new Error(`Goal '${goal}' is not enabled for the ${governance.subscriptionLabel}.`);
  }
}

function assertCourseTypePermission(governance: CourseGovernancePolicy, courseType: CourseType): void {
  if (!isCourseTypeAllowed(governance, courseType)) {
    throw new Error(`Course type '${courseType}' is not enabled for the ${governance.subscriptionLabel}.`);
  }
}

function assertVisibilityPermission(governance: CourseGovernancePolicy, visibility: CourseVisibility): void {
  if (!isVisibilityAllowed(governance, visibility)) {
    throw new Error(`Visibility '${visibility}' is not enabled for the ${governance.subscriptionLabel}.`);
  }
}

function toCourseRecord(tenantSlug: string, row: CourseRow): Course {
  const priceInr = Number(row.price_inr ?? 0);
  const isFree = row.is_free ?? priceInr <= 0;

  return {
    id: row.id,
    tenantSlug,
    title: row.title,
    subtitle: row.subtitle ?? "",
    summary: row.summary ?? row.description ?? "",
    description: row.description ?? row.summary ?? "",
    educator: row.educator_name ?? "Faculty Team",
    timetableText: row.timetable_text ?? "",
    courseType: normalizeCourseType(row.course_type),
    visibility: normalizeVisibility(row.visibility, isFree),
    goal: row.goal ?? "General",
    priceLabel: formatPriceLabel(priceInr, isFree),
    priceInr,
    isFree,
    isEnrolled: row.is_enrolled ?? false,
    landingUrl: row.landing_url ?? "",
    badge: row.badge ?? undefined,
  };
}

async function listTenantSlugs(): Promise<string[]> {
  const result = await queryPlatform<TenantSlugRow>("select slug from platform.tenants order by created_at desc");
  return result.rows.map((row) => row.slug);
}

async function listCoursesForTenant(tenantSlug: string): Promise<Course[]> {
  const result = await queryTenant<CourseRow>(
    tenantSlug,
    (schema) => `select
        id::text as id,
        title,
        subtitle,
        summary,
        description,
        educator_name,
        timetable_text,
        course_type,
        visibility,
        goal,
        price_inr,
        is_free,
        is_enrolled,
        landing_url,
        badge
      from ${schema}.courses
      order by coalesce(updated_at, created_at) desc, created_at desc`,
  );

  return result.rows.map((row) => toCourseRecord(tenantSlug, row));
}

async function getCourseForTenant(courseId: string, tenantSlug: string): Promise<Course | null> {
  const result = await queryTenant<CourseRow>(
    tenantSlug,
    (schema) => `select
        id::text as id,
        title,
        subtitle,
        summary,
        description,
        educator_name,
        timetable_text,
        course_type,
        visibility,
        goal,
        price_inr,
        is_free,
        is_enrolled,
        landing_url,
        badge
      from ${schema}.courses
      where id = $1::uuid
      limit 1`,
    [courseId],
  );

  const row = result.rows[0];
  return row ? toCourseRecord(tenantSlug, row) : null;
}

async function listGoalsForTenant(tenantSlug: string): Promise<CourseGoal[]> {
  const result = await queryTenant<CourseGoalRow>(
    tenantSlug,
    (schema) => `select
        goal,
        count(*)::int as course_count
      from ${schema}.courses
      where nullif(trim(coalesce(goal, '')), '') is not null
      group by goal
      order by lower(goal) asc`,
  );

  return result.rows
    .filter((row) => row.goal)
    .map((row) => ({
      goal: row.goal as string,
      courseCount: Number(row.course_count ?? 0),
    }));
}

export async function listCourses(tenantSlug?: string): Promise<Course[]> {
  if (tenantSlug) {
    return listCoursesForTenant(tenantSlug);
  }

  const tenantSlugs = await listTenantSlugs();
  const courseGroups = await Promise.all(tenantSlugs.map((slug) => listCoursesForTenant(slug)));
  return courseGroups.flat();
}

export async function listCourseGoals(tenantSlug?: string): Promise<CourseGoal[]> {
  if (tenantSlug) {
    return listGoalsForTenant(tenantSlug);
  }

  const tenantSlugs = await listTenantSlugs();
  const goalGroups = await Promise.all(tenantSlugs.map((slug) => listGoalsForTenant(slug)));
  const aggregate = new Map<string, number>();

  for (const item of goalGroups.flat()) {
    aggregate.set(item.goal, (aggregate.get(item.goal) ?? 0) + item.courseCount);
  }

  return [...aggregate.entries()]
    .map(([goal, courseCount]) => ({ goal, courseCount }))
    .sort((left, right) => left.goal.localeCompare(right.goal));
}

export async function getCourseConstraints(tenantSlug: string): Promise<CourseGovernancePolicy> {
  const governance = await requireCourseGovernancePolicy(tenantSlug);
  return governance;
}

export async function addCourse(input: CreateCourseInput): Promise<Course> {
  const isFree = input.isFree ?? false;
  const visibility = normalizeVisibility(input.visibility, isFree);
  const governance = await requireCourseGovernancePolicy(input.tenantSlug);
  assertCourseManagementEnabled(governance);
  assertCourseQuota(governance);
  assertGoalPermission(governance, input.goal.trim());
  assertCourseTypePermission(governance, input.courseType);
  assertVisibilityPermission(governance, visibility);
  const priceInr = parsePriceInr({
    isFree,
    priceInr: input.priceInr,
    priceLabel: input.priceLabel,
  });
  const landingUrl = input.landingUrl?.trim().length
    ? input.landingUrl.trim()
    : `https://${input.tenantSlug}.lms.localtest.me/courses/${slugify(input.title)}`;
  const summary = cleanOptionalText(input.summary) ?? cleanOptionalText(input.description) ?? "";
  const description = cleanOptionalText(input.description) ?? summary;

  const result = await queryTenant<CourseRow>(
    input.tenantSlug,
    (schema) => `insert into ${schema}.courses (
        title,
        subtitle,
        summary,
        description,
        educator_name,
        timetable_text,
        course_type,
        price_inr,
        visibility,
        goal,
        landing_url,
        badge,
        is_free,
        is_enrolled,
        updated_at
      ) values (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, now()
      )
      returning
        id::text as id,
        title,
        subtitle,
        summary,
        description,
        educator_name,
        timetable_text,
        course_type,
        visibility,
        goal,
        price_inr,
        is_free,
        is_enrolled,
        landing_url,
        badge`,
    [
      input.title.trim(),
      cleanOptionalText(input.subtitle),
      summary,
      description,
      cleanOptionalText(input.educator),
      cleanOptionalText(input.timetableText),
      input.courseType,
      priceInr,
      visibility,
      input.goal.trim(),
      landingUrl,
      cleanOptionalText(input.badge),
      isFree,
      input.isEnrolled ?? false,
    ],
  );

  const row = result.rows[0];
  if (!row) {
    throw new Error("Unable to create course.");
  }

  return toCourseRecord(input.tenantSlug, row);
}

export async function updateCourse(courseId: string, input: UpdateCourseInput): Promise<Course> {
  const governance = await requireCourseGovernancePolicy(input.tenantSlug);
  assertCourseManagementEnabled(governance);
  const current = await getCourseForTenant(courseId, input.tenantSlug);
  if (!current) {
    throw new Error("Course not found.");
  }

  const isFree = input.isFree ?? current.isFree;
  const visibility = normalizeVisibility(input.visibility ?? current.visibility, isFree);
  const nextGoal = input.goal?.trim() || current.goal;
  const nextCourseType = input.courseType ?? current.courseType;

  if (input.goal?.trim() && input.goal.trim() !== current.goal) {
    assertGoalPermission(governance, nextGoal);
  }

  if (input.courseType && input.courseType !== current.courseType) {
    assertCourseTypePermission(governance, nextCourseType);
  }

  if ((input.visibility && input.visibility !== current.visibility) || input.isFree !== undefined) {
    assertVisibilityPermission(governance, visibility);
  }

  const priceInr = parsePriceInr({
    isFree,
    priceInr: input.priceInr,
    priceLabel: input.priceLabel ?? current.priceLabel,
  });
  const title = input.title?.trim() || current.title;
  const landingUrl = input.landingUrl?.trim().length
    ? input.landingUrl.trim()
    : (current.landingUrl || `https://${input.tenantSlug}.lms.localtest.me/courses/${slugify(title)}`);
  const summary = cleanOptionalText(input.summary) ?? current.summary;
  const description = cleanOptionalText(input.description) ?? current.description;

  const result = await queryTenant<CourseRow>(
    input.tenantSlug,
    (schema) => `update ${schema}.courses
      set
        title = $2,
        subtitle = $3,
        summary = $4,
        description = $5,
        educator_name = $6,
        timetable_text = $7,
        course_type = $8,
        price_inr = $9,
        visibility = $10,
        goal = $11,
        landing_url = $12,
        badge = $13,
        is_free = $14,
        is_enrolled = $15,
        updated_at = now()
      where id = $1::uuid
      returning
        id::text as id,
        title,
        subtitle,
        summary,
        description,
        educator_name,
        timetable_text,
        course_type,
        visibility,
        goal,
        price_inr,
        is_free,
        is_enrolled,
        landing_url,
        badge`,
    [
      courseId,
      title,
      cleanOptionalText(input.subtitle) ?? cleanOptionalText(current.subtitle),
      summary,
      description,
      cleanOptionalText(input.educator) ?? cleanOptionalText(current.educator),
      cleanOptionalText(input.timetableText) ?? cleanOptionalText(current.timetableText),
      input.courseType ?? current.courseType,
      priceInr,
      visibility,
      input.goal?.trim() || current.goal,
      landingUrl,
      cleanOptionalText(input.badge) ?? cleanOptionalText(current.badge),
      isFree,
      input.isEnrolled ?? current.isEnrolled,
    ],
  );

  const row = result.rows[0];
  if (!row) {
    throw new Error("Unable to update course.");
  }

  return toCourseRecord(input.tenantSlug, row);
}

export async function deleteCourse(courseId: string, tenantSlug: string): Promise<boolean> {
  const governance = await requireCourseGovernancePolicy(tenantSlug);
  assertCourseManagementEnabled(governance);

  const result = await queryTenant<{ id: string }>(
    tenantSlug,
    (schema) => `delete from ${schema}.courses where id = $1::uuid returning id::text as id`,
    [courseId],
  );

  return result.rowCount > 0;
}
