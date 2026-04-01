import { readJsonBody, sendJson, type RouteContext } from "../app/http";
import { toTenantSchema } from "../app/tenant-runtime";
import type {
  ClientStatus,
  CreateTenantInput,
  UpdateTenantCourseGovernanceInput,
  UpdateTenantMobileBrandingInput,
  UpdateTenantInput,
} from "../domain/tenant";
import {
  findTenantCourseGovernance,
  upsertTenantCourseGovernance,
} from "../repositories/tenant-course-governance-repository";
import { addTenant, findTenant, listTenants, updateTenant, updateTenantStatus } from "../repositories/tenant-repository";
import {
  findTenantMobileBranding,
  upsertTenantMobileBranding,
} from "../repositories/tenant-mobile-branding-repository";

function decodeTenantSlug(value: string): string {
  return decodeURIComponent(value);
}

function toErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  if (typeof error === "string" && error.trim()) {
    return error;
  }

  return fallback;
}

export async function handleTenantRoutes(context: RouteContext): Promise<boolean> {
  if (context.req.method === "GET" && context.url.pathname === "/tenants") {
    try {
      sendJson(context.res, 200, { items: await listTenants() });
    }
    catch (error) {
      sendJson(context.res, 503, { message: toErrorMessage(error, "Unable to list tenants") });
    }

    return true;
  }

  if (context.req.method === "POST" && context.url.pathname === "/tenants") {
    const payload = (await readJsonBody<CreateTenantInput>(context.req)) ?? null;

    if (!payload?.slug || !payload.displayName || !payload.primaryDomain) {
      sendJson(context.res, 400, { message: "slug, displayName, and primaryDomain are required" });
      return true;
    }

    try {
      const tenant = await addTenant(payload, toTenantSchema);
      sendJson(context.res, 201, {
        message: "Tenant created. Provision schema and domain verification next.",
        tenant,
      });
    }
    catch (error) {
      sendJson(context.res, 409, { message: toErrorMessage(error, "Unable to create tenant") });
    }

    return true;
  }

  const brandingMatch = context.url.pathname.match(/^\/tenants\/([^/]+)\/mobile-branding$/);
  if (brandingMatch) {
    const slug = decodeTenantSlug(brandingMatch[1]);

    if (context.req.method === "GET") {
      try {
        const branding = await findTenantMobileBranding(slug);

        if (!branding) {
          sendJson(context.res, 404, { message: "Tenant mobile branding not found" });
          return true;
        }

        sendJson(context.res, 200, { branding });
      }
      catch (error) {
        sendJson(context.res, 503, {
          message: toErrorMessage(error, "Unable to load tenant mobile branding"),
        });
      }

      return true;
    }

    if (context.req.method === "PATCH") {
      const payload = (await readJsonBody<UpdateTenantMobileBrandingInput>(context.req)) ?? {};

      try {
        const branding = await upsertTenantMobileBranding(slug, payload);

        if (!branding) {
          sendJson(context.res, 404, { message: "Tenant not found" });
          return true;
        }

        sendJson(context.res, 200, {
          message: "Tenant mobile branding updated successfully.",
          branding,
        });
      }
      catch (error) {
        sendJson(context.res, 503, {
          message: toErrorMessage(error, "Unable to update tenant mobile branding"),
        });
      }

      return true;
    }
  }

  const governanceMatch = context.url.pathname.match(/^\/tenants\/([^/]+)\/course-governance$/);
  if (governanceMatch) {
    const slug = decodeTenantSlug(governanceMatch[1]);

    if (context.req.method === "GET") {
      try {
        const governance = await findTenantCourseGovernance(slug);

        if (!governance) {
          sendJson(context.res, 404, { message: "Tenant course governance not found" });
          return true;
        }

        sendJson(context.res, 200, { governance });
      }
      catch (error) {
        sendJson(context.res, 503, {
          message: toErrorMessage(error, "Unable to load tenant course governance"),
        });
      }

      return true;
    }

    if (context.req.method === "PATCH") {
      const payload = (await readJsonBody<UpdateTenantCourseGovernanceInput>(context.req)) ?? {};

      try {
        const governance = await upsertTenantCourseGovernance(slug, payload);

        if (!governance) {
          sendJson(context.res, 404, { message: "Tenant not found" });
          return true;
        }

        sendJson(context.res, 200, {
          message: "Tenant course governance updated successfully.",
          governance,
        });
      }
      catch (error) {
        sendJson(context.res, 503, {
          message: toErrorMessage(error, "Unable to update tenant course governance"),
        });
      }

      return true;
    }
  }

  const statusMatch = context.url.pathname.match(/^\/tenants\/([^/]+)\/status$/);
  if (context.req.method === "PATCH" && statusMatch) {
    const payload = (await readJsonBody<{ status?: ClientStatus }>(context.req)) ?? {};

    if (!payload.status) {
      sendJson(context.res, 400, { message: "status is required" });
      return true;
    }

    try {
      const tenant = await updateTenantStatus(decodeTenantSlug(statusMatch[1]), payload.status);

      if (!tenant) {
        sendJson(context.res, 404, { message: "Tenant not found" });
        return true;
      }

      sendJson(context.res, 200, {
        message: `Tenant status updated to ${payload.status}`,
        tenant,
      });
    }
    catch (error) {
      sendJson(context.res, 503, { message: toErrorMessage(error, "Unable to update tenant status") });
    }

    return true;
  }

  const tenantMatch = context.url.pathname.match(/^\/tenants\/([^/]+)$/);
  if (tenantMatch) {
    const slug = decodeTenantSlug(tenantMatch[1]);

    if (context.req.method === "GET") {
      try {
        const tenant = await findTenant(slug);

        if (!tenant) {
          sendJson(context.res, 404, { message: "Tenant not found" });
          return true;
        }

        sendJson(context.res, 200, { tenant });
      }
      catch (error) {
        sendJson(context.res, 503, { message: toErrorMessage(error, "Unable to load tenant") });
      }

      return true;
    }

    if (context.req.method === "PATCH") {
      const payload = (await readJsonBody<UpdateTenantInput>(context.req)) ?? {};

      try {
        const tenant = await updateTenant(slug, payload);

        if (!tenant) {
          sendJson(context.res, 404, { message: "Tenant not found" });
          return true;
        }

        sendJson(context.res, 200, {
          message: "Tenant updated successfully.",
          tenant,
        });
      }
      catch (error) {
        sendJson(context.res, 409, { message: toErrorMessage(error, "Unable to update tenant") });
      }

      return true;
    }
  }

  return false;
}
