export function buildAccessDecision(slug: string, status: string, canAccess: boolean) {
  return {
    slug,
    status,
    canAccess,
    learnerAccessBlocked: status === "suspended" || status === "revoked",
    adminAccessBlocked: status === "revoked",
  };
}
