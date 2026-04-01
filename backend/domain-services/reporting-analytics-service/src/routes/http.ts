import { sendJson, type RouteContext } from "../app/http";
import { analyticsDashboards } from "../domain/analytics-dashboards.ts";

export function handlePrimaryRoute(context: RouteContext): boolean {
  if (context.url.pathname !== "/" && context.url.pathname !== "/capabilities") {
    return false;
  }

  sendJson(context.res, 200, analyticsDashboards);
  return true;
}
