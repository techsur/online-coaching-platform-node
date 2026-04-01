import { sendJson, type RouteContext } from "../app/http";
import { billingOverview } from "../domain/billing-overview.ts";

export function handlePrimaryRoute(context: RouteContext): boolean {
  if (context.url.pathname !== "/" && context.url.pathname !== "/capabilities") {
    return false;
  }

  sendJson(context.res, 200, billingOverview);
  return true;
}
