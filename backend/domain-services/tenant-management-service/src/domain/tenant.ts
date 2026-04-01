export type ClientStatus = "trial" | "active" | "suspended" | "revoked";
export type TenantPlan = "trial" | "scale" | "enterprise";
export type AllowedCourseType = "recorded" | "live" | "hybrid" | "test_series";
export type AllowedCourseVisibility = "public" | "batch" | "paid";

export interface TenantRecord {
  id: string;
  slug: string;
  displayName: string;
  primaryDomain: string;
  schemaName: string;
  status: ClientStatus;
  plan: TenantPlan;
  modules: string[];
  monthlyRecurringRevenue: number;
  logoUrl?: string;
  brandColor?: string;
  supportEmail?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTenantInput {
  slug: string;
  displayName: string;
  primaryDomain: string;
  plan?: TenantPlan;
  modules?: string[];
  logoUrl?: string;
  brandColor?: string;
  supportEmail?: string;
  monthlyRecurringRevenue?: number;
}

export interface UpdateTenantInput {
  displayName?: string;
  primaryDomain?: string;
  plan?: TenantPlan;
  modules?: string[];
  logoUrl?: string | null;
  brandColor?: string | null;
  supportEmail?: string | null;
  monthlyRecurringRevenue?: number;
}

export interface TenantMobileBrandingRecord {
  tenantSlug: string;
  appName: string;
  primaryLabel: string;
  secondaryLabel: string;
  tagline: string;
  logoText: string;
  logoUrl?: string | null;
  logoAssetPath?: string | null;
  logoBackgroundColor: string;
  logoForegroundColor: string;
  supportEmail?: string | null;
  primaryColor: string;
  accentColor: string;
  termsUrl?: string | null;
  privacyUrl?: string | null;
  shareMessage?: string | null;
  youtubeUrl?: string | null;
  socialLinksUrl?: string | null;
  updatedAt: string;
}

export interface UpdateTenantMobileBrandingInput {
  appName?: string | null;
  primaryLabel?: string | null;
  secondaryLabel?: string | null;
  tagline?: string | null;
  logoText?: string | null;
  logoUrl?: string | null;
  logoAssetPath?: string | null;
  logoBackgroundColor?: string | null;
  logoForegroundColor?: string | null;
  supportEmail?: string | null;
  primaryColor?: string | null;
  accentColor?: string | null;
  termsUrl?: string | null;
  privacyUrl?: string | null;
  shareMessage?: string | null;
  youtubeUrl?: string | null;
  socialLinksUrl?: string | null;
}

export interface TenantCourseGovernanceRecord {
  tenantSlug: string;
  subscriptionLabel: string;
  canManageCourses: boolean;
  restrictGoals: boolean;
  allowedGoals: string[];
  restrictCourseTypes: boolean;
  allowedCourseTypes: AllowedCourseType[];
  restrictVisibilities: boolean;
  allowedVisibilities: AllowedCourseVisibility[];
  maxCourses?: number | null;
  updatedAt: string;
}

export interface UpdateTenantCourseGovernanceInput {
  subscriptionLabel?: string | null;
  canManageCourses?: boolean;
  restrictGoals?: boolean;
  allowedGoals?: string[] | null;
  restrictCourseTypes?: boolean;
  allowedCourseTypes?: AllowedCourseType[] | null;
  restrictVisibilities?: boolean;
  allowedVisibilities?: AllowedCourseVisibility[] | null;
  maxCourses?: number | null;
}

const defaultPlanRevenue: Record<TenantPlan, number> = {
  trial: 0,
  scale: 500000,
  enterprise: 780000,
};

export function createTenantRecord(
  input: CreateTenantInput,
  nextIndex: number,
  toTenantSchemaName: (slug: string) => string,
): TenantRecord {
  const now = new Date().toISOString();
  const plan = input.plan ?? "trial";

  return {
    id: `tenant_${nextIndex}`,
    slug: input.slug,
    displayName: input.displayName,
    primaryDomain: input.primaryDomain,
    schemaName: toTenantSchemaName(input.slug),
    status: "trial",
    plan,
    modules: input.modules ?? ["courses", "live_classes"],
    monthlyRecurringRevenue: input.monthlyRecurringRevenue ?? defaultPlanRevenue[plan],
    logoUrl: input.logoUrl,
    brandColor: input.brandColor,
    supportEmail: input.supportEmail,
    createdAt: now,
    updatedAt: now,
  };
}

export function applyTenantUpdate(existing: TenantRecord, input: UpdateTenantInput): TenantRecord {
  const nextPlan = input.plan ?? existing.plan;

  return {
    ...existing,
    displayName: input.displayName ?? existing.displayName,
    primaryDomain: input.primaryDomain ?? existing.primaryDomain,
    plan: nextPlan,
    modules: input.modules ?? existing.modules,
    monthlyRecurringRevenue:
      input.monthlyRecurringRevenue ??
      (input.plan && existing.monthlyRecurringRevenue === defaultPlanRevenue[existing.plan]
        ? defaultPlanRevenue[nextPlan]
        : existing.monthlyRecurringRevenue),
    logoUrl: input.logoUrl === null ? undefined : input.logoUrl ?? existing.logoUrl,
    brandColor: input.brandColor === null ? undefined : input.brandColor ?? existing.brandColor,
    supportEmail: input.supportEmail === null ? undefined : input.supportEmail ?? existing.supportEmail,
    updatedAt: new Date().toISOString(),
  };
}
