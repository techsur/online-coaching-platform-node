import { sendJson, startJsonServer } from "./http";
import { handleDashboardRoutes } from "../routes/dashboard";
import { handleHealthRoute } from "../routes/health";

const port = Number(process.env.PORT ?? 8095);

export function startServer(): void {
  startJsonServer(port, async (context) => {
    if (handleHealthRoute(context, port)) {
      return;
    }

    if (await handleDashboardRoutes(context)) {
      return;
    }

    sendJson(context.res, 404, { service: "platform-admin-bff", message: "Route not found" });
  });
}
