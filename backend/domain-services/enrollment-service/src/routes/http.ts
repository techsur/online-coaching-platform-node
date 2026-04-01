import { sendJson, type RouteContext } from "../app/http";
import { enrollmentOverview } from "../domain/enrollment-overview.ts";

export function handlePrimaryRoute(context: RouteContext): boolean {
  if (context.url.pathname !== "/" && context.url.pathname !== "/capabilities") {
    return false;
  }

  sendJson(context.res, 200, enrollmentOverview);
  return true;
}
