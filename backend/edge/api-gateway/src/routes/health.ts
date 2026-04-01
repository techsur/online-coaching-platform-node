import { sendJson, type RouteContext } from "../app/http";

export function handleHealthRoute(context: RouteContext, serviceName: string, port: number): boolean {
  if (context.url.pathname !== "/health") {
    return false;
  }

  sendJson(context.res, 200, { service: serviceName, status: "ok", port });
  return true;
}
