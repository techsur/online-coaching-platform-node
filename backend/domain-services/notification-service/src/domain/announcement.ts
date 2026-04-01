export type AnnouncementKind = "notice" | "notification";

export interface AnnouncementItem {
  id: string;
  tenantSlug: string;
  kind: AnnouncementKind;
  title: string;
  message: string;
  createdAt: string;
}

export interface CreateAnnouncementInput {
  tenantSlug: string;
  kind: AnnouncementKind;
  title: string;
  message: string;
}
