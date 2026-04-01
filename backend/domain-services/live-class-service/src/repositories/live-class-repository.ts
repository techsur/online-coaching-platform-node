import { queryPlatform, queryTenant } from "../app/postgres";
import type { CreateLiveClassInput, LiveClass } from "../domain/live-class";

interface LiveClassRow {
  id: string;
  title: string;
  provider: string;
  start_at: string | Date;
  end_at: string | Date;
  instructor_name: string;
  meeting_url: string | null;
}

interface TenantSlugRow {
  slug: string;
}

function normalizeProvider(value: string | null | undefined): LiveClass["provider"] {
  if (value === "zoom" || value === "google-meet" || value === "teams" || value === "native" || value === "youtube-live") {
    return value;
  }

  return "native";
}

function toLiveClassRecord(tenantSlug: string, row: LiveClassRow): LiveClass {
  return {
    id: row.id,
    tenantSlug,
    title: row.title,
    provider: normalizeProvider(row.provider),
    startsAt: new Date(row.start_at).toISOString(),
    endsAt: new Date(row.end_at).toISOString(),
    faculty: row.instructor_name,
    joinUrl: row.meeting_url ?? "",
  };
}

async function listTenantSlugs(): Promise<string[]> {
  const result = await queryPlatform<TenantSlugRow>("select slug from platform.tenants order by created_at desc");
  return result.rows.map((row) => row.slug);
}

async function listLiveClassesForTenant(tenantSlug: string): Promise<LiveClass[]> {
  const result = await queryTenant<LiveClassRow>(
    tenantSlug,
    (schema) => `select
        id::text as id,
        title,
        provider,
        start_at,
        end_at,
        instructor_name,
        meeting_url
      from ${schema}.live_classes
      where status <> 'cancelled'
      order by start_at asc`,
  );

  return result.rows.map((row) => toLiveClassRecord(tenantSlug, row));
}

export async function listLiveClasses(tenantSlug?: string): Promise<LiveClass[]> {
  if (tenantSlug) {
    return listLiveClassesForTenant(tenantSlug);
  }

  const tenantSlugs = await listTenantSlugs();
  const liveClassGroups = await Promise.all(tenantSlugs.map((slug) => listLiveClassesForTenant(slug)));
  return liveClassGroups.flat();
}

export async function addLiveClass(input: CreateLiveClassInput): Promise<LiveClass> {
  const result = await queryTenant<LiveClassRow>(
    input.tenantSlug,
    (schema) => `insert into ${schema}.live_classes (
        title,
        provider,
        start_at,
        end_at,
        instructor_name,
        meeting_url,
        status
      ) values (
        $1, $2, $3::timestamptz, $4::timestamptz, $5, $6, 'scheduled'
      )
      returning
        id::text as id,
        title,
        provider,
        start_at,
        end_at,
        instructor_name,
        meeting_url`,
    [
      input.title,
      input.provider,
      input.startsAt,
      input.endsAt,
      input.faculty,
      input.joinUrl,
    ],
  );

  const row = result.rows[0];
  if (!row) {
    throw new Error("Unable to schedule live class.");
  }

  return toLiveClassRecord(input.tenantSlug, row);
}
