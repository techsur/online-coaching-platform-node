import { sendJson, startJsonServer } from "./http";
import { handleAccessRoutes } from "../routes/access";
import { handleHealthRoute } from "../routes/health";

const port = Number(process.env.PORT ?? 8090);

export function startServer(): void {
  startJsonServer(port, (context) => {
    if (handleHealthRoute(context, port)) {
      return;
    }

    if (handleAccessRoutes(context)) {
      return;
    }

    sendJson(context.res, 404, { service: "tenant-access-service", message: "Route not found" });
  });
}
