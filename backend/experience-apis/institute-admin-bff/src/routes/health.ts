import { sendJson, type RouteContext } from "../app/http";

export function handleHealthRoute(context: RouteContext, port: number, tenantSlug: string): boolean {
  if (context.url.pathname !== "/health") {
    return false;
  }

  sendJson(context.res, 200, { service: "institute-admin-bff", status: "ok", port, tenantSlug });
  return true;
}
