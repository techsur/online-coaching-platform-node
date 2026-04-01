import { sendJson, startJsonServer } from "./http";
import { handleHealthRoute } from "../routes/health";
import { handleTenantRoutes } from "../routes/tenants";

const port = Number(process.env.PORT ?? 8083);

export function startServer(): void {
  startJsonServer(port, async (context) => {
    if (await handleHealthRoute(context, port)) {
      return;
    }

    if (await handleTenantRoutes(context)) {
      return;
    }

    sendJson(context.res, 404, { service: "tenant-management-service", message: "Route not found" });
  });
}
