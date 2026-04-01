import { readJsonBody, sendJson, type RouteContext } from "../app/http";
import {
  createClient,
  getClientCourseGovernance,
  getClientMobileBranding,
  isUpstreamServiceError,
  listClients,
  updateClient,
  updateClientCourseGovernance,
  updateClientMobileBranding,
  updateClientStatus,
  type CreateClientInput,
  type UpdateClientCourseGovernanceInput,
  type UpdateClientMobileBrandingInput,
  type UpdateClientInput,
} from "../app/tenant-management-client";
import { buildPlatformDashboard } from "../domain/platform-dashboard";

function sendUpstreamError(context: RouteContext, error: unknown): void {
  if (isUpstreamServiceError(error)) {
    sendJson(context.res, error.statusCode, { message: error.message });
    return;
  }

  sendJson(context.res, 502, { message: error instanceof Error ? error.message : "Upstream request failed" });
}

export async function handleDashboardRoutes(context: RouteContext): Promise<boolean> {
  if (context.req.method === "GET" && context.url.pathname === "/dashboard") {
    try {
      const clients = await listClients();
      sendJson(context.res, 200, buildPlatformDashboard(clients));
    }
    catch (error) {
      sendUpstreamError(context, error);
    }

    return true;
  }

  if (context.req.method === "GET" && context.url.pathname === "/clients") {
    try {
      const clients = await listClients();
      sendJson(context.res, 200, { items: clients });
    }
    catch (error) {
      sendUpstreamError(context, error);
    }

    return true;
  }

  if (context.req.method === "POST" && context.url.pathname === "/clients") {
    try {
      const payload = (await readJsonBody<CreateClientInput>(context.req)) ?? null;
      const client = await createClient(payload as CreateClientInput);
      sendJson(context.res, 201, { message: "Client workspace created.", client });
    }
    catch (error) {
      sendUpstreamError(context, error);
    }

    return true;
  }

  const revokeMatch = context.url.pathname.match(/^\/clients\/([^/]+)\/revoke$/);
  if (context.req.method === "POST" && revokeMatch) {
    try {
      const client = await updateClientStatus(decodeURIComponent(revokeMatch[1]), { status: "revoked" });
      sendJson(context.res, 200, { message: "Client revoked", client });
    }
    catch (error) {
      sendUpstreamError(context, error);
    }

    return true;
  }

  const statusMatch = context.url.pathname.match(/^\/clients\/([^/]+)\/status$/);
  if (context.req.method === "PATCH" && statusMatch) {
    try {
      const payload = (await readJsonBody<{ status?: "trial" | "active" | "suspended" | "revoked" }>(context.req)) ?? {};

      if (!payload.status) {
        sendJson(context.res, 400, { message: "status is required" });
        return true;
      }

      const client = await updateClientStatus(decodeURIComponent(statusMatch[1]), { status: payload.status });
      sendJson(context.res, 200, { message: `Client status updated to ${payload.status}.`, client });
    }
    catch (error) {
      sendUpstreamError(context, error);
    }

    return true;
  }

  const brandingMatch = context.url.pathname.match(/^\/clients\/([^/]+)\/mobile-branding$/);
  if (brandingMatch) {
    const slug = decodeURIComponent(brandingMatch[1]);

    if (context.req.method === "GET") {
      try {
        const branding = await getClientMobileBranding(slug);
        sendJson(context.res, 200, { branding });
      }
      catch (error) {
        sendUpstreamError(context, error);
      }

      return true;
    }

    if (context.req.method === "PATCH") {
      try {
        const payload = (await readJsonBody<UpdateClientMobileBrandingInput>(context.req)) ?? {};
        const branding = await updateClientMobileBranding(slug, payload);
        sendJson(context.res, 200, { message: "Client mobile branding updated.", branding });
      }
      catch (error) {
        sendUpstreamError(context, error);
      }

      return true;
    }
  }

  const governanceMatch = context.url.pathname.match(/^\/clients\/([^/]+)\/course-governance$/);
  if (governanceMatch) {
    const slug = decodeURIComponent(governanceMatch[1]);

    if (context.req.method === "GET") {
      try {
        const governance = await getClientCourseGovernance(slug);
        sendJson(context.res, 200, { governance });
      }
      catch (error) {
        sendUpstreamError(context, error);
      }

      return true;
    }

    if (context.req.method === "PATCH") {
      try {
        const payload = (await readJsonBody<UpdateClientCourseGovernanceInput>(context.req)) ?? {};
        const governance = await updateClientCourseGovernance(slug, payload);
        sendJson(context.res, 200, { message: "Client course governance updated.", governance });
      }
      catch (error) {
        sendUpstreamError(context, error);
      }

      return true;
    }
  }

  const clientMatch = context.url.pathname.match(/^\/clients\/([^/]+)$/);
  if (context.req.method === "PATCH" && clientMatch) {
    try {
      const payload = (await readJsonBody<UpdateClientInput>(context.req)) ?? {};
      const client = await updateClient(decodeURIComponent(clientMatch[1]), payload);
      sendJson(context.res, 200, { message: "Client updated.", client });
    }
    catch (error) {
      sendUpstreamError(context, error);
    }

    return true;
  }

  return false;
}
