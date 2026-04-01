import { sendJson, startJsonServer } from "./http";
import { handleHealthRoute } from "../routes/health";
import { handlePrimaryRoute } from "../routes/http";

const port = Number(process.env.PORT ?? 8092);

export function startServer(): void {
  startJsonServer(port, (context) => {
    if (handleHealthRoute(context, port)) {
      return;
    }

    if (handlePrimaryRoute(context)) {
      return;
    }

    sendJson(context.res, 404, { service: "search-indexing-service", message: "Route not found" });
  });
}
