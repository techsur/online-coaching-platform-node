import { getTenantMobileExperienceConfig, type MobileUserProfile } from "./white-label-config";

export interface MobileLoginInput {
  identifier: string;
  password: string;
  loginMethod?: "phone" | "email";
  tenantSlug?: string;
}

function applyIdentifierToUser(user: MobileUserProfile, identifier: string, loginMethod?: "phone" | "email"): MobileUserProfile {
  if (loginMethod === "email" || identifier.includes("@")) {
    return {
      ...user,
      email: identifier,
    };
  }

  return {
    ...user,
    phone: identifier,
  };
}

export function createMobileSession(input: MobileLoginInput) {
  const identifier = input.identifier.trim();
  const password = input.password.trim();

  if (!identifier || !password) {
    throw new Error("identifier and password are required");
  }

  const tenantSlug = input.tenantSlug?.trim() || "demo";
  const tenantConfig = getTenantMobileExperienceConfig(tenantSlug);
  const user = applyIdentifierToUser(tenantConfig.user, identifier, input.loginMethod);

  return {
    token: `mobile-token-${tenantSlug}`,
    refreshToken: `mobile-refresh-${tenantSlug}`,
    tenantSlug,
    user,
    branding: tenantConfig.branding,
    login: tenantConfig.login,
    issuedAt: new Date().toISOString(),
  };
}

export function getProfileForTenant(tenantSlug?: string) {
  const resolvedTenantSlug = tenantSlug?.trim() || "demo";
  const tenantConfig = getTenantMobileExperienceConfig(resolvedTenantSlug);

  return {
    tenantSlug: resolvedTenantSlug,
    user: tenantConfig.user,
    branding: tenantConfig.branding,
  };
}
