import { sendJson, startJsonServer } from "./http";
import { handleDashboardRoute, resolveTenantSlug } from "../routes/dashboard";
import { handleHealthRoute } from "../routes/health";

const port = Number(process.env.PORT ?? 8096);

export function startServer(): void {
  startJsonServer(port, async (context) => {
    const tenantSlug = resolveTenantSlug(context);

    if (handleHealthRoute(context, port, tenantSlug)) {
      return;
    }

    if (await handleDashboardRoute(context, tenantSlug)) {
      return;
    }

    sendJson(context.res, 404, { service: "institute-admin-bff", message: "Route not found", tenantSlug });
  });
}
