import { sendJson, startJsonServer } from "./http";
import { handleHealthRoute } from "../routes/health";
import { handleRouteTableRoute } from "../routes/route-table";

const port = Number(process.env.PORT ?? 9090);
const serviceName = "api-gateway";

export function startServer(): void {
  startJsonServer(port, (context) => {
    if (handleHealthRoute(context, serviceName, port)) {
      return;
    }

    if (handleRouteTableRoute(context)) {
      return;
    }

    sendJson(context.res, 404, { service: serviceName, message: "Route not found" });
  });
}
