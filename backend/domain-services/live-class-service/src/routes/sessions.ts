import { readJsonBody, sendJson, type RouteContext } from "../app/http";
import type { CreateLiveClassInput } from "../domain/live-class";
import { addLiveClass, listLiveClasses } from "../repositories/live-class-repository";

export async function handleSessionRoutes(context: RouteContext): Promise<boolean> {
  if (context.req.method === "GET" && context.url.pathname === "/sessions") {
    const tenantSlug = context.url.searchParams.get("tenantSlug") ?? undefined;
    sendJson(context.res, 200, { items: await listLiveClasses(tenantSlug) });
    return true;
  }

  if (context.req.method === "POST" && context.url.pathname === "/sessions") {
    const payload = (await readJsonBody<CreateLiveClassInput>(context.req)) ?? null;

    if (!payload?.tenantSlug || !payload.title || !payload.startsAt || !payload.endsAt) {
      sendJson(context.res, 400, { message: "tenantSlug, title, startsAt, and endsAt are required" });
      return true;
    }

    const session = await addLiveClass(payload);
    sendJson(context.res, 201, { message: "Live class scheduled", session });
    return true;
  }

  return false;
}
