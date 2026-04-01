import { queryPlatform } from "../app/postgres";
import { sendJson, type RouteContext } from "../app/http";

export async function handleHealthRoute(context: RouteContext, port: number): Promise<boolean> {
  if (context.url.pathname !== "/health") {
    return false;
  }

  try {
    await queryPlatform("select 1");
    sendJson(context.res, 200, { service: "tenant-management-service", status: "ok", port });
  }
  catch (error) {
    sendJson(context.res, 503, {
      service: "tenant-management-service",
      status: "degraded",
      port,
      message: error instanceof Error && error.message.trim()
        ? error.message
        : "Database dependency is unavailable.",
    });
  }

  return true;
}
