import { sendJson, startJsonServer } from "./http";
import { handleHealthRoute } from "../routes/health";
import { handleHomeRoute, resolveTenantSlug } from "../routes/home";

const port = Number(process.env.PORT ?? 8093);

export function startServer(): void {
  startJsonServer(port, (context) => {
    const tenantSlug = resolveTenantSlug(context);

    if (handleHealthRoute(context, port, tenantSlug)) {
      return;
    }

    if (handleHomeRoute(context, tenantSlug)) {
      return;
    }

    sendJson(context.res, 404, { service: "learner-bff", message: "Route not found", tenantSlug });
  });
}
