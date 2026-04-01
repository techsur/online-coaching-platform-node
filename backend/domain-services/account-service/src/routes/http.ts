import { sendJson, type RouteContext } from "../app/http";
import { accountCapabilities } from "../domain/account-capabilities.ts";

export function handlePrimaryRoute(context: RouteContext): boolean {
  if (context.url.pathname !== "/" && context.url.pathname !== "/capabilities") {
    return false;
  }

  sendJson(context.res, 200, accountCapabilities);
  return true;
}
