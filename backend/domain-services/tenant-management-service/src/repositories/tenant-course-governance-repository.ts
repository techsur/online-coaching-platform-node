import { queryPlatform } from "../app/postgres";
import type {
  AllowedCourseType,
  AllowedCourseVisibility,
  TenantCourseGovernanceRecord,
  TenantPlan,
  UpdateTenantCourseGovernanceInput,
} from "../domain/tenant";

interface TenantCourseGovernanceRow {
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

function normalizePlan(planCode: string | null | undefined): TenantPlan {
  if (planCode === "scale" || planCode === "enterprise" || planCode === "trial") {
    return planCode;
  }

  return "trial";
}

function defaultSubscriptionLabel(planCode: string | null | undefined): string {
  const plan = normalizePlan(planCode);

  if (plan === "enterprise") {
    return "Enterprise catalog";
  }

  if (plan === "scale") {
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

function normalizeCourseTypes(value: unknown): AllowedCourseType[] {
  return normalizeStringList(value).filter((item): item is AllowedCourseType =>
    item === "recorded" || item === "live" || item === "hybrid" || item === "test_series"
  );
}

function normalizeVisibilities(value: unknown): AllowedCourseVisibility[] {
  return normalizeStringList(value).filter((item): item is AllowedCourseVisibility =>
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

function toRecord(row: TenantCourseGovernanceRow): TenantCourseGovernanceRecord {
  const subscriptionLabel = cleanLabel(row.subscription_label, defaultSubscriptionLabel(row.plan_code));

  return {
    tenantSlug: row.tenant_slug,
    subscriptionLabel,
    canManageCourses: row.can_manage_courses ?? true,
    restrictGoals: row.restrict_goals ?? false,
    allowedGoals: normalizeStringList(row.allowed_goals),
    restrictCourseTypes: row.restrict_course_types ?? false,
    allowedCourseTypes: normalizeCourseTypes(row.allowed_course_types),
    restrictVisibilities: row.restrict_visibilities ?? false,
    allowedVisibilities: normalizeVisibilities(row.allowed_visibilities),
    maxCourses: normalizeMaxCourses(row.max_courses),
    updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : new Date().toISOString(),
  };
}

async function fetchGovernanceRow(tenantSlug: string): Promise<TenantCourseGovernanceRow | null> {
  const result = await queryPlatform<TenantCourseGovernanceRow>(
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

export async function ensureTenantCourseGovernanceDefaults(tenantId: string, planCode: string): Promise<void> {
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

export async function findTenantCourseGovernance(tenantSlug: string): Promise<TenantCourseGovernanceRecord | null> {
  const existing = await fetchGovernanceRow(tenantSlug);
  if (!existing) {
    return null;
  }

  await ensureTenantCourseGovernanceDefaults(existing.tenant_id, existing.plan_code);

  const current = await fetchGovernanceRow(tenantSlug);
  return current ? toRecord(current) : null;
}

export async function upsertTenantCourseGovernance(
  tenantSlug: string,
  input: UpdateTenantCourseGovernanceInput,
): Promise<TenantCourseGovernanceRecord | null> {
  const existing = await fetchGovernanceRow(tenantSlug);
  if (!existing) {
    return null;
  }

  await ensureTenantCourseGovernanceDefaults(existing.tenant_id, existing.plan_code);
  const current = await findTenantCourseGovernance(tenantSlug);
  if (!current) {
    return null;
  }

  const subscriptionLabel = cleanLabel(input.subscriptionLabel, current.subscriptionLabel);
  const allowedGoals = input.allowedGoals === null ? [] : (input.allowedGoals ?? current.allowedGoals);
  const allowedCourseTypes = input.allowedCourseTypes === null
    ? []
    : (input.allowedCourseTypes ?? current.allowedCourseTypes);
  const allowedVisibilities = input.allowedVisibilities === null
    ? []
    : (input.allowedVisibilities ?? current.allowedVisibilities);
  const maxCourses = input.maxCourses === undefined ? current.maxCourses ?? null : normalizeMaxCourses(input.maxCourses);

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
        $3,
        $4,
        $5::jsonb,
        $6,
        $7::jsonb,
        $8,
        $9::jsonb,
        $10,
        now()
      )
      on conflict (tenant_id) do update set
        subscription_label = excluded.subscription_label,
        can_manage_courses = excluded.can_manage_courses,
        restrict_goals = excluded.restrict_goals,
        allowed_goals = excluded.allowed_goals,
        restrict_course_types = excluded.restrict_course_types,
        allowed_course_types = excluded.allowed_course_types,
        restrict_visibilities = excluded.restrict_visibilities,
        allowed_visibilities = excluded.allowed_visibilities,
        max_courses = excluded.max_courses,
        updated_at = now()`,
    [
      existing.tenant_id,
      subscriptionLabel,
      input.canManageCourses ?? current.canManageCourses,
      input.restrictGoals ?? current.restrictGoals,
      JSON.stringify(normalizeStringList(allowedGoals)),
      input.restrictCourseTypes ?? current.restrictCourseTypes,
      JSON.stringify(normalizeCourseTypes(allowedCourseTypes)),
      input.restrictVisibilities ?? current.restrictVisibilities,
      JSON.stringify(normalizeVisibilities(allowedVisibilities)),
      maxCourses,
    ],
  );

  return findTenantCourseGovernance(tenantSlug);
}
