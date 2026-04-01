import { queryPlatform, queryTenant } from "../app/postgres";
import type { CourseType, CourseVisibility } from "../domain/course";
import type { CourseGovernancePolicy } from "../domain/course-governance";

interface GovernanceRow {
  tenant_id: string;
  tenant_slug: string;
  plan_code: string;
  subscription_label: string | null;
  can_manage_courses: boolean | null;
  restrict_goals: boolean | null;
  allowed_goals: unknown;
  restrict_course_types: boolean | null;
  allowed_course_types: unknown;
  restrict_visibilities: boolean | null;
  allowed_visibilities: unknown;
  max_courses: number | string | null;
  updated_at: string | Date | null;
}

function defaultSubscriptionLabel(planCode: string | null | undefined): string {
  if (planCode === "enterprise") {
    return "Enterprise catalog";
  }

  if (planCode === "scale") {
    return "Scale catalog";
  }

  return "Trial catalog";
}

function normalizeStringList(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const seen = new Set<string>();

  for (const item of value) {
    if (typeof item !== "string") {
      continue;
    }

    const normalized = item.trim();
    if (!normalized) {
      continue;
    }

    seen.add(normalized);
  }

  return [...seen];
}

function normalizeCourseTypes(value: unknown): CourseType[] {
  return normalizeStringList(value).filter((item): item is CourseType =>
    item === "recorded" || item === "live" || item === "hybrid" || item === "test_series"
  );
}

function normalizeVisibilities(value: unknown): CourseVisibility[] {
  return normalizeStringList(value).filter((item): item is CourseVisibility =>
    item === "public" || item === "batch" || item === "paid"
  );
}

function normalizeMaxCourses(value: number | string | null | undefined): number | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return null;
  }

  return Math.round(parsed);
}

function cleanLabel(value: string | null | undefined, fallback: string): string {
  const normalized = value?.trim();
  return normalized || fallback;
}

async function fetchGovernanceRow(tenantSlug: string): Promise<GovernanceRow | null> {
  const result = await queryPlatform<GovernanceRow>(
    `select
        t.id::text as tenant_id,
        t.slug as tenant_slug,
        t.plan_code,
        g.subscription_label,
        g.can_manage_courses,
        g.restrict_goals,
        g.allowed_goals,
        g.restrict_course_types,
        g.allowed_course_types,
        g.restrict_visibilities,
        g.allowed_visibilities,
        g.max_courses,
        g.updated_at
      from platform.tenants t
      left join platform.tenant_course_governance g on g.tenant_id = t.id
      where t.slug = $1
      limit 1`,
    [tenantSlug],
  );

  return result.rows[0] ?? null;
}

async function ensureDefaults(tenantId: string, planCode: string): Promise<void> {
  await queryPlatform(
    `insert into platform.tenant_course_governance (
        tenant_id,
        subscription_label,
        can_manage_courses,
        restrict_goals,
        allowed_goals,
        restrict_course_types,
        allowed_course_types,
        restrict_visibilities,
        allowed_visibilities,
        max_courses,
        updated_at
      ) values (
        $1,
        $2,
        true,
        false,
        '[]'::jsonb,
        false,
        '[]'::jsonb,
        false,
        '[]'::jsonb,
        null,
        now()
      )
      on conflict (tenant_id) do nothing`,
    [tenantId, defaultSubscriptionLabel(planCode)],
  );
}

async function countCoursesForTenant(tenantSlug: string): Promise<number> {
  const result = await queryTenant<{ course_count: number | string }>(
    tenantSlug,
    (schema) => `select count(*)::int as course_count from ${schema}.courses`,
  );

  return Number(result.rows[0]?.course_count ?? 0);
}

export async function findCourseGovernancePolicy(tenantSlug: string): Promise<CourseGovernancePolicy | null> {
  const existing = await fetchGovernanceRow(tenantSlug);
  if (!existing) {
    return null;
  }

  await ensureDefaults(existing.tenant_id, existing.plan_code);
  const [current, currentCourseCount] = await Promise.all([
    fetchGovernanceRow(tenantSlug),
    countCoursesForTenant(tenantSlug),
  ]);

  if (!current) {
    return null;
  }

  const maxCourses = normalizeMaxCourses(current.max_courses);
  const remainingCourseSlots = maxCourses === null ? null : Math.max(maxCourses - currentCourseCount, 0);

  return {
    tenantSlug: current.tenant_slug,
    subscriptionLabel: cleanLabel(current.subscription_label, defaultSubscriptionLabel(current.plan_code)),
    canManageCourses: current.can_manage_courses ?? true,
    restrictGoals: current.restrict_goals ?? false,
    allowedGoals: normalizeStringList(current.allowed_goals),
    restrictCourseTypes: current.restrict_course_types ?? false,
    allowedCourseTypes: normalizeCourseTypes(current.allowed_course_types),
    restrictVisibilities: current.restrict_visibilities ?? false,
    allowedVisibilities: normalizeVisibilities(current.allowed_visibilities),
    maxCourses,
    currentCourseCount,
    remainingCourseSlots,
    updatedAt: current.updated_at ? new Date(current.updated_at).toISOString() : new Date().toISOString(),
  };
}
