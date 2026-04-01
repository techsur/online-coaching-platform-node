import { sendJson, type RouteContext } from "../app/http";
import { routeTable } from "../domain/route-table";

export function handleRouteTableRoute(context: RouteContext): boolean {
  if (context.url.pathname === "/" || context.url.pathname === "/routes") {
    sendJson(context.res, 200, {
      service: "api-gateway",
      message: "Edge route table for the coaching SaaS platform.",
      routes: routeTable,
    });
    return true;
  }

  return false;
}
