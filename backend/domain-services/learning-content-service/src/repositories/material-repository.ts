import { queryPlatform, queryTenant } from "../app/postgres";
import type { CreateMaterialInput, Material } from "../domain/material";

interface MaterialRow {
  id: string;
  title: string;
  material_type: string;
  course_name: string | null;
  visibility: string | null;
  asset_url: string | null;
  storage_key: string;
  is_downloadable: boolean;
}

interface TenantSlugRow {
  slug: string;
}

function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    || "material";
}

function normalizeVisibility(value: string | null | undefined): Material["visibility"] {
  if (value === "public" || value === "batch" || value === "paid") {
    return value;
  }

  return "batch";
}

function normalizeMaterialType(value: string | null | undefined): Material["materialType"] {
  if (value === "pdf" || value === "video" || value === "attachment" || value === "note") {
    return value;
  }

  return "pdf";
}

function toMaterialRecord(tenantSlug: string, row: MaterialRow): Material {
  return {
    id: row.id,
    tenantSlug,
    title: row.title,
    materialType: normalizeMaterialType(row.material_type),
    courseName: row.course_name ?? "General",
    visibility: normalizeVisibility(row.visibility),
    assetUrl: row.asset_url ?? row.storage_key,
    isDownloadable: row.is_downloadable,
  };
}

async function listTenantSlugs(): Promise<string[]> {
  const result = await queryPlatform<TenantSlugRow>("select slug from platform.tenants order by created_at desc");
  return result.rows.map((row) => row.slug);
}

async function resolveCourseId(tenantSlug: string, courseName: string): Promise<string | null> {
  const result = await queryTenant<{ id: string }>(
    tenantSlug,
    (schema) => `select id::text as id
      from ${schema}.courses
      where lower(title) = lower($1)
      limit 1`,
    [courseName],
  );

  return result.rows[0]?.id ?? null;
}

async function listMaterialsForTenant(tenantSlug: string): Promise<Material[]> {
  const result = await queryTenant<MaterialRow>(
    tenantSlug,
    (schema) => `select
        m.id::text as id,
        m.title,
        m.material_type,
        c.title as course_name,
        m.visibility,
        m.asset_url,
        m.storage_key,
        m.is_downloadable
      from ${schema}.materials m
      left join ${schema}.courses c on c.id = m.course_id
      order by m.created_at desc`,
  );

  return result.rows.map((row) => toMaterialRecord(tenantSlug, row));
}

export async function listMaterials(tenantSlug?: string): Promise<Material[]> {
  if (tenantSlug) {
    return listMaterialsForTenant(tenantSlug);
  }

  const tenantSlugs = await listTenantSlugs();
  const materialGroups = await Promise.all(tenantSlugs.map((slug) => listMaterialsForTenant(slug)));
  return materialGroups.flat();
}

export async function addMaterial(input: CreateMaterialInput): Promise<Material> {
  const courseId = await resolveCourseId(input.tenantSlug, input.courseName);
  const assetUrl = input.assetUrl.trim().length > 0
    ? input.assetUrl
    : `https://${input.tenantSlug}.lms.localtest.me/materials/${slugify(input.title)}`;

  const result = await queryTenant<MaterialRow>(
    input.tenantSlug,
    (schema) => `insert into ${schema}.materials (
        course_id,
        title,
        material_type,
        storage_key,
        asset_url,
        visibility,
        is_downloadable
      ) values (
        $1::uuid,
        $2,
        $3,
        $4,
        $5,
        $6,
        $7
      )
      returning
        id::text as id,
        title,
        material_type,
        (select title from ${schema}.courses where id = course_id) as course_name,
        visibility,
        asset_url,
        storage_key,
        is_downloadable`,
    [
      courseId,
      input.title,
      input.materialType,
      assetUrl,
      assetUrl,
      input.visibility,
      input.isDownloadable,
    ],
  );

  const row = result.rows[0];
  if (!row) {
    throw new Error("Unable to create material.");
  }

  return toMaterialRecord(input.tenantSlug, row);
}
