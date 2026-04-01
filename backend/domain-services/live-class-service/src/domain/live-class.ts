export interface LiveClass {
  id: string;
  tenantSlug: string;
  title: string;
  provider: "zoom" | "google-meet" | "teams" | "native" | "youtube-live";
  startsAt: string;
  endsAt: string;
  faculty: string;
  joinUrl: string;
}

export type CreateLiveClassInput = Omit<LiveClass, "id">;
