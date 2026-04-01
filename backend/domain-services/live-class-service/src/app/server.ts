import { sendJson, startJsonServer } from "./http";
import { handleHealthRoute } from "../routes/health";
import { handleSessionRoutes } from "../routes/sessions";

const port = Number(process.env.PORT ?? 8086);

export function startServer(): void {
  startJsonServer(port, async (context) => {
    if (handleHealthRoute(context, port)) {
      return;
    }

    if (await handleSessionRoutes(context)) {
      return;
    }

    sendJson(context.res, 404, { service: "live-class-service", message: "Route not found" });
  });
}
