import { sendJson, startJsonServer } from "./http";
import { handleHealthRoute } from "../routes/health";
import { handleMaterialRoutes } from "../routes/materials";

const port = Number(process.env.PORT ?? 8085);

export function startServer(): void {
  startJsonServer(port, async (context) => {
    if (handleHealthRoute(context, port)) {
      return;
    }

    if (await handleMaterialRoutes(context)) {
      return;
    }

    sendJson(context.res, 404, { service: "learning-content-service", message: "Route not found" });
  });
}
