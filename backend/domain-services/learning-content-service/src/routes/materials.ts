import { readJsonBody, sendJson, type RouteContext } from "../app/http";
import type { CreateMaterialInput } from "../domain/material";
import { addMaterial, listMaterials } from "../repositories/material-repository";

export async function handleMaterialRoutes(context: RouteContext): Promise<boolean> {
  if (context.req.method === "GET" && context.url.pathname === "/materials") {
    const tenantSlug = context.url.searchParams.get("tenantSlug") ?? undefined;
    sendJson(context.res, 200, { items: await listMaterials(tenantSlug) });
    return true;
  }

  if (context.req.method === "POST" && context.url.pathname === "/materials") {
    const payload = (await readJsonBody<CreateMaterialInput>(context.req)) ?? null;

    if (!payload?.tenantSlug || !payload.title || !payload.materialType) {
      sendJson(context.res, 400, { message: "tenantSlug, title, and materialType are required" });
      return true;
    }

    const material = await addMaterial(payload);
    sendJson(context.res, 201, { message: "Material queued for storage and indexing", material });
    return true;
  }

  return false;
}
