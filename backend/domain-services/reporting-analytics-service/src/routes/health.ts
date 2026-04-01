import { sendJson, type RouteContext } from "../app/http";

export function handleHealthRoute(context: RouteContext, port: number): boolean {
  if (context.url.pathname !== "/health") {
    return false;
  }

  sendJson(context.res, 200, { service: "reporting-analytics-service", status: "ok", port });
  return true;
}
