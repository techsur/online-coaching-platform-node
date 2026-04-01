export type ClientStatus = "trial" | "active" | "suspended" | "revoked";

export interface TenantBranding {
  appName: string;
  logoUrl?: string;
  primaryColor: string;
  secondaryColor: string;
  supportEmail?: string;
}

export interface TenantModule {
  code: string;
  name: string;
  enabled: boolean;
}

export interface TenantSummary {
  id: string;
  slug: string;
  displayName: string;
  status: ClientStatus;
  primaryDomain: string;
  schemaName: string;
  modules: TenantModule[];
  branding: TenantBranding;
}

export interface LiveClassSession {
  id: string;
  title: string;
  startsAt: string;
  endsAt: string;
  instructorName: string;
  provider: "zoom" | "google-meet" | "teams" | "native";
  status: "draft" | "scheduled" | "live" | "completed" | "cancelled";
}

