import { sendJson, type RouteContext } from "../app/http";
import { resolveTenantFromHost } from "../app/tenant-runtime";
import { buildLearnerHome } from "../domain/learner-home";

export function resolveTenantSlug(context: RouteContext): string {
  return (
    String(context.req.headers["x-tenant-slug"] ?? "") ||
    resolveTenantFromHost(context.req.headers.host ?? "demo.lms.com") ||
    "demo"
  );
}

export function handleHomeRoute(context: RouteContext, tenantSlug: string): boolean {
  if (context.url.pathname !== "/" && context.url.pathname !== "/home") {
    return false;
  }

  sendJson(context.res, 200, buildLearnerHome(tenantSlug));
  return true;
}

