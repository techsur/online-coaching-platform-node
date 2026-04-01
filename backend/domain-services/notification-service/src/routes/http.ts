import { readJsonBody, sendJson, type RouteContext } from "../app/http";
import type { CreateAnnouncementInput } from "../domain/announcement";
import { notificationChannels } from "../domain/notification-channels.ts";
import { addAnnouncement, listAnnouncements } from "../repositories/announcement-repository";

export async function handlePrimaryRoute(context: RouteContext): Promise<boolean> {
  if (context.req.method === "GET" && context.url.pathname === "/announcements") {
    const tenantSlug = context.url.searchParams.get("tenantSlug");

    if (!tenantSlug) {
      sendJson(context.res, 400, { message: "tenantSlug is required" });
      return true;
    }

    sendJson(context.res, 200, { items: await listAnnouncements(tenantSlug) });
    return true;
  }

  if (context.req.method === "POST" && context.url.pathname === "/announcements") {
    const payload = (await readJsonBody<CreateAnnouncementInput>(context.req)) ?? null;

    if (!payload?.tenantSlug || !payload.kind || !payload.title || !payload.message) {
      sendJson(context.res, 400, { message: "tenantSlug, kind, title, and message are required" });
      return true;
    }

    const item = await addAnnouncement(payload);
    sendJson(context.res, 201, { message: "Announcement created", item });
    return true;
  }

  if (context.url.pathname !== "/" && context.url.pathname !== "/capabilities") {
    return false;
  }

  sendJson(context.res, 200, notificationChannels);
  return true;
}
