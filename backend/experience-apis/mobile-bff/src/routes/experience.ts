import { sendJson, type RouteContext } from "../app/http";
import { getMobileExperience } from "../domain/mobile-experience";

export function handleExperienceRoute(context: RouteContext): boolean {
  if (context.url.pathname !== "/" && context.url.pathname !== "/experience") {
    return false;
  }

  sendJson(context.res, 200, getMobileExperience());
  return true;
}
