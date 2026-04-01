import { sendJson, type RouteContext } from "../app/http";
import { canAccessTenant } from "../app/tenant-runtime";
import { buildAccessDecision } from "../domain/access-decision";
import { getTenantStatus } from "../repositories/access-policy-repository";

export function handleAccessRoutes(context: RouteContext): boolean {
  const match = context.url.pathname.match(/^\/tenants\/([^/]+)\/access$/);
  if (!match) {
    return false;
  }

  const slug = match[1];
  const status = getTenantStatus(slug);
  sendJson(context.res, 200, buildAccessDecision(slug, status, canAccessTenant(status)));
  return true;
}

