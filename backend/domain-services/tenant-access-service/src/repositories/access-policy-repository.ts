const tenantStatuses: Record<string, string> = {
  sachinacademy: "active",
  rojgarwithankit: "active",
  futurerankers: "suspended",
  blockedinstitute: "revoked",
};

export function getTenantStatus(slug: string): string {
  return tenantStatuses[slug] ?? "trial";
}
