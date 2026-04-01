import { sendJson, type RouteContext } from "../app/http";
import { identityCapabilities } from "../domain/identity-capabilities.ts";

export function handlePrimaryRoute(context: RouteContext): boolean {
  if (context.url.pathname !== "/" && context.url.pathname !== "/capabilities") {
    return false;
  }

  sendJson(context.res, 200, identityCapabilities);
  return true;
}
