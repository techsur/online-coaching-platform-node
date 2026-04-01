import { sendJson, startJsonServer } from "./http";
import { handleHealthRoute } from "../routes/health";
import { handlePrimaryRoute } from "../routes/http";

const port = Number(process.env.PORT ?? 8084);

export function startServer(): void {
  startJsonServer(port, async (context) => {
    if (handleHealthRoute(context, port)) {
      return;
    }

    if (await handlePrimaryRoute(context)) {
      return;
    }

    sendJson(context.res, 404, { service: "course-catalog-service", message: "Route not found" });
  });
}
