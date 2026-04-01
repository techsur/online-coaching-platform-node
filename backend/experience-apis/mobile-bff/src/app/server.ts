import { sendJson, startJsonServer } from "./http";
import { getMobileExperience } from "../domain/mobile-experience";
import { handleApiV1Routes } from "../routes/api-v1";
import { handleExperienceRoute } from "../routes/experience";
import { handleHealthRoute } from "../routes/health";

const port = Number(process.env.PORT ?? 8094);

export function startServer(): void {
  startJsonServer(port, async (context) => {
    if (handleHealthRoute(context, port)) {
      return;
    }

    if (await handleApiV1Routes(context)) {
      return;
    }

    if (handleExperienceRoute(context)) {
      return;
    }

    sendJson(context.res, 404, { ...getMobileExperience(), message: "Route not found" });
  });
}
