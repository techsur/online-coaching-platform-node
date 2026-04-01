import { sendJson, type RouteContext } from "../app/http";
import { searchTargets } from "../domain/search-targets.ts";

export function handlePrimaryRoute(context: RouteContext): boolean {
  if (context.url.pathname !== "/" && context.url.pathname !== "/capabilities") {
    return false;
  }

  sendJson(context.res, 200, searchTargets);
  return true;
}
