import { queryTenant } from "../app/postgres";
import type { AnnouncementItem, AnnouncementKind, CreateAnnouncementInput } from "../domain/announcement";

interface AnnouncementRow {
  id: string;
  title: string;
  body: string;
  announcement_type: string | null;
  published_at: string | Date;
}

function normalizeKind(value: string | null | undefined): AnnouncementKind {
  return value === "notification" ? "notification" : "notice";
}

function toAnnouncementItem(tenantSlug: string, row: AnnouncementRow): AnnouncementItem {
  return {
    id: row.id,
    tenantSlug,
    kind: normalizeKind(row.announcement_type),
    title: row.title,
    message: row.body,
    createdAt: new Date(row.published_at).toISOString(),
  };
}

export async function listAnnouncements(tenantSlug: string): Promise<AnnouncementItem[]> {
  const result = await queryTenant<AnnouncementRow>(
    tenantSlug,
    (schema) => `select
        id::text as id,
        title,
        body,
        announcement_type,
        published_at
      from ${schema}.announcements
      order by published_at desc`,
  );

  return result.rows.map((row) => toAnnouncementItem(tenantSlug, row));
}

export async function addAnnouncement(input: CreateAnnouncementInput): Promise<AnnouncementItem> {
  const result = await queryTenant<AnnouncementRow>(
    input.tenantSlug,
    (schema) => `insert into ${schema}.announcements (
        title,
        body,
        announcement_type,
        audience,
        published_at
      ) values (
        $1, $2, $3, 'all', now()
      )
      returning
        id::text as id,
        title,
        body,
        announcement_type,
        published_at`,
    [input.title, input.message, input.kind],
  );

  const row = result.rows[0];
  if (!row) {
    throw new Error("Unable to create announcement.");
  }

  return toAnnouncementItem(input.tenantSlug, row);
}
