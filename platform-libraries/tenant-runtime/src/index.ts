export const DEFAULT_ROOT_DOMAIN = "lms.com";

export function toTenantSchema(slug: string): string {
  return `tenant_${slug.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`;
}

export function resolveTenantFromHost(host: string, rootDomain = DEFAULT_ROOT_DOMAIN): string | null {
  const normalized = host.toLowerCase().split(":")[0];

  if (normalized === `superadmin.${rootDomain}`) {
    return null;
  }

  if (normalized.endsWith(`.${rootDomain}`)) {
    return normalized.replace(`.${rootDomain}`, "");
  }

  return normalized.includes(".") ? normalized : null;
}

export function canAccessTenant(status: string): boolean {
  return status === "active" || status === "trial";
}

