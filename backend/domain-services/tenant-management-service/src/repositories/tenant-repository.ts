import type { DatabaseError } from "pg";
import { queryPlatform } from "../app/postgres";
import type { ClientStatus, CreateTenantInput, TenantPlan, TenantRecord, UpdateTenantInput } from "../domain/tenant";
import { ensureTenantCourseGovernanceDefaults } from "./tenant-course-governance-repository";

interface TenantRow {
  id: string;
  slug: string;
  display_name: string;
  primary_domain: string;
  schema_name: string;
  status: string;
  plan_code: string;
  enabled_modules: unknown;
  monthly_recurring_revenue: number | string | null;
  logo_url: string | null;
  brand_color: string | null;
  support_email: string | null;
  created_at: string | Date;
  updated_at: string | Date;
}

interface TenantExistsRow {
  slug: string;
  primary_domain: string;
}

const defaultPlanRevenue: Record<TenantPlan, number> = {
  trial: 0,
  scale: 500000,
  enterprise: 780000,
};

function normalizePlan(planCode: string | null | undefined): TenantPlan {
  if (planCode === "growth") {
    return "scale";
  }

  if (planCode === "scale" || planCode === "enterprise" || planCode === "trial") {
    return planCode;
  }

  return "trial";
}

function normalizeStatus(status: string | null | undefined): ClientStatus {
  if (status === "active" || status === "suspended" || status === "revoked" || status === "trial") {
    return status;
  }

  return "trial";
}

function normalizeModules(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }

  return ["courses", "live_classes"];
}

function toTenantRecord(row: TenantRow): TenantRecord {
  const plan = normalizePlan(row.plan_code);
  const monthlyRecurringRevenue = Number(row.monthly_recurring_revenue ?? defaultPlanRevenue[plan]);

  return {
    id: row.id,
    slug: row.slug,
    displayName: row.display_name,
    primaryDomain: row.primary_domain,
    schemaName: row.schema_name,
    status: normalizeStatus(row.status),
    plan,
    modules: normalizeModules(row.enabled_modules),
    monthlyRecurringRevenue: Number.isFinite(monthlyRecurringRevenue)
      ? monthlyRecurringRevenue
      : defaultPlanRevenue[plan],
    logoUrl: row.logo_url ?? undefined,
    brandColor: row.brand_color ?? undefined,
    supportEmail: row.support_email ?? undefined,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

function splitDisplayName(displayName: string): { primaryLabel: string; secondaryLabel: string } {
  const parts = displayName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return { primaryLabel: "LEARN", secondaryLabel: "Academy" };
  }

  if (parts.length === 1) {
    return { primaryLabel: parts[0].toUpperCase(), secondaryLabel: "" };
  }

  return {
    primaryLabel: parts[0].toUpperCase(),
    secondaryLabel: parts.slice(1).join(" "),
  };
}

function resolveMonthlyRecurringRevenue(input: CreateTenantInput | UpdateTenantInput, plan: TenantPlan): number {
  return input.monthlyRecurringRevenue ?? defaultPlanRevenue[plan];
}

function asDatabaseError(error: unknown): DatabaseError | null {
  if (!error || typeof error !== "object") {
    return null;
  }

  return "code" in error ? (error as DatabaseError) : null;
}

function translateDatabaseError(error: unknown): never {
  const databaseError = asDatabaseError(error);
  if (databaseError?.code === "23505") {
    if (databaseError.constraint?.includes("slug")) {
      throw new Error("A tenant with this slug already exists.");
    }

    if (databaseError.constraint?.includes("primary_domain")) {
      throw new Error("A tenant with this primary domain already exists.");
    }

    if (databaseError.constraint?.includes("schema_name")) {
      throw new Error("A tenant with this schema name already exists.");
    }
  }

  throw error instanceof Error ? error : new Error("Unexpected tenant repository failure.");
}

async function findTenantDuplicates(
  slug: string,
  primaryDomain: string,
  currentSlug?: string,
): Promise<void> {
  const result = await queryPlatform<TenantExistsRow>(
    `select slug, primary_domain
     from platform.tenants
     where (slug = $1 or lower(primary_domain) = lower($2))
       and ($3::text is null or slug <> $3)`,
    [slug, primaryDomain, currentSlug ?? null],
  );

  const duplicateSlug = result.rows.find((row) => row.slug === slug);
  if (duplicateSlug) {
    throw new Error(`A tenant with slug '${slug}' already exists.`);
  }

  const duplicateDomain = result.rows.find((row) => row.primary_domain.toLowerCase() === primaryDomain.toLowerCase());
  if (duplicateDomain) {
    throw new Error(`A tenant with domain '${primaryDomain}' already exists.`);
  }
}

async function fetchTenantRow(slug: string): Promise<TenantRow | null> {
  const result = await queryPlatform<TenantRow>(
    `select
        t.id::text as id,
        t.slug,
        t.display_name,
        t.primary_domain,
        t.schema_name,
        t.status::text as status,
        t.plan_code,
        t.enabled_modules,
        t.monthly_recurring_revenue,
        coalesce(b.logo_url, t.logo_url) as logo_url,
        coalesce(b.primary_color, t.theme ->> 'primaryColor') as brand_color,
        b.support_email,
        t.created_at,
        t.updated_at
      from platform.tenants t
      left join platform.tenant_branding b on b.tenant_id = t.id
      where t.slug = $1
      limit 1`,
    [slug],
  );

  return result.rows[0] ?? null;
}

async function upsertTenantBrandBasics(
  tenantId: string,
  displayName: string,
  logoUrl: string | null | undefined,
  brandColor: string | null | undefined,
  supportEmail: string | null | undefined,
): Promise<void> {
  const labels = splitDisplayName(displayName);
  const logoText = labels.primaryLabel.substring(0, Math.min(2, labels.primaryLabel.length)) || "L";

  await queryPlatform(
    `insert into platform.tenant_branding (
        tenant_id,
        app_name,
        logo_url,
        primary_color,
        support_email,
        primary_label,
        secondary_label,
        logo_text,
        updated_at
      ) values (
        $1, $2, $3, $4, $5, $6, $7, $8, now()
      )
      on conflict (tenant_id) do update set
        logo_url = excluded.logo_url,
        primary_color = excluded.primary_color,
        support_email = excluded.support_email,
        updated_at = now()`,
    [
      tenantId,
      displayName,
      logoUrl ?? null,
      brandColor ?? "#2196F3",
      supportEmail ?? null,
      labels.primaryLabel,
      labels.secondaryLabel,
      logoText,
    ],
  );
}

export async function listTenants(): Promise<TenantRecord[]> {
  const result = await queryPlatform<TenantRow>(
    `select
        t.id::text as id,
        t.slug,
        t.display_name,
        t.primary_domain,
        t.schema_name,
        t.status::text as status,
        t.plan_code,
        t.enabled_modules,
        t.monthly_recurring_revenue,
        coalesce(b.logo_url, t.logo_url) as logo_url,
        coalesce(b.primary_color, t.theme ->> 'primaryColor') as brand_color,
        b.support_email,
        t.created_at,
        t.updated_at
      from platform.tenants t
      left join platform.tenant_branding b on b.tenant_id = t.id
      order by t.created_at desc`,
  );

  return result.rows.map(toTenantRecord);
}

export async function findTenant(slug: string): Promise<TenantRecord | null> {
  const row = await fetchTenantRow(slug);
  return row ? toTenantRecord(row) : null;
}

export async function addTenant(
  input: CreateTenantInput,
  toTenantSchemaName: (slug: string) => string,
): Promise<TenantRecord> {
  await findTenantDuplicates(input.slug, input.primaryDomain);

  const plan = normalizePlan(input.plan);
  const modules = input.modules && input.modules.length > 0 ? input.modules : ["courses", "live_classes"];
  const monthlyRecurringRevenue = resolveMonthlyRecurringRevenue(input, plan);

  try {
    const insertResult = await queryPlatform<{ id: string }>(
      `insert into platform.tenants (
          slug,
          display_name,
          legal_name,
          plan_code,
          status,
          primary_domain,
          schema_name,
          logo_url,
          theme,
          enabled_modules,
          monthly_recurring_revenue
        ) values (
          $1,
          $2,
          $2,
          $3,
          'trial',
          $4,
          $5,
          $6,
          jsonb_build_object('primaryColor', coalesce($7, '#14213d')),
          $8::jsonb,
          $9
        )
        returning id::text as id`,
      [
        input.slug,
        input.displayName,
        plan,
        input.primaryDomain,
        toTenantSchemaName(input.slug),
        input.logoUrl ?? null,
        input.brandColor ?? "#14213d",
        JSON.stringify(modules),
        monthlyRecurringRevenue,
      ],
    );

    const tenantId = insertResult.rows[0]?.id;
    if (!tenantId) {
      throw new Error("Unable to create tenant record.");
    }

    await queryPlatform("select platform.provision_tenant_schema($1)", [input.slug]);
    await upsertTenantBrandBasics(
      tenantId,
      input.displayName,
      input.logoUrl,
      input.brandColor,
      input.supportEmail,
    );
    await ensureTenantCourseGovernanceDefaults(tenantId, plan);

    const tenant = await findTenant(input.slug);
    if (!tenant) {
      throw new Error("Tenant created but could not be reloaded.");
    }

    return tenant;
  }
  catch (error) {
    translateDatabaseError(error);
  }
}

export async function updateTenant(slug: string, input: UpdateTenantInput): Promise<TenantRecord | null> {
  const existing = await findTenant(slug);
  if (!existing) {
    return null;
  }

  const nextPrimaryDomain = input.primaryDomain ?? existing.primaryDomain;
  await findTenantDuplicates(existing.slug, nextPrimaryDomain, existing.slug);

  const nextPlan = normalizePlan(input.plan ?? existing.plan);
  const nextModules = input.modules ?? existing.modules;
  const nextBrandColor = input.brandColor === null ? null : (input.brandColor ?? existing.brandColor ?? "#14213d");
  const nextLogoUrl = input.logoUrl === null ? null : (input.logoUrl ?? existing.logoUrl ?? null);
  const nextSupportEmail = input.supportEmail === null ? null : (input.supportEmail ?? existing.supportEmail ?? null);
  const nextDisplayName = input.displayName ?? existing.displayName;
  const nextMonthlyRecurringRevenue = input.monthlyRecurringRevenue ?? existing.monthlyRecurringRevenue;

  try {
    await queryPlatform(
      `update platform.tenants
       set
         display_name = $2,
         legal_name = $2,
         plan_code = $3,
         primary_domain = $4,
         logo_url = $5,
         theme = jsonb_build_object('primaryColor', coalesce($6, '#14213d')),
         enabled_modules = $7::jsonb,
         monthly_recurring_revenue = $8,
         updated_at = now()
       where slug = $1`,
      [
        slug,
        nextDisplayName,
        nextPlan,
        nextPrimaryDomain,
        nextLogoUrl,
        nextBrandColor,
        JSON.stringify(nextModules),
        nextMonthlyRecurringRevenue,
      ],
    );

    await upsertTenantBrandBasics(
      existing.id,
      nextDisplayName,
      nextLogoUrl,
      nextBrandColor,
      nextSupportEmail,
    );

    return findTenant(slug);
  }
  catch (error) {
    translateDatabaseError(error);
  }
}

export async function updateTenantStatus(slug: string, status: ClientStatus): Promise<TenantRecord | null> {
  const existing = await findTenant(slug);
  if (!existing) {
    return null;
  }

  await queryPlatform(
    `update platform.tenants
     set
       status = $2::platform.client_status,
       revoked_at = case when $2 = 'revoked' then now() else null end,
       updated_at = now()
     where slug = $1`,
    [slug, status],
  );

  return findTenant(slug);
}
