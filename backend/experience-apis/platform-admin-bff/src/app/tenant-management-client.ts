import type { PlatformClient } from "../domain/platform-dashboard";

export interface CreateClientInput {
  slug: string;
  displayName: string;
  primaryDomain: string;
  plan?: "trial" | "scale" | "enterprise";
  modules?: string[];
  logoUrl?: string;
  brandColor?: string;
  supportEmail?: string;
  monthlyRecurringRevenue?: number;
}

export interface UpdateClientInput {
  displayName?: string;
  primaryDomain?: string;
  plan?: "trial" | "scale" | "enterprise";
  modules?: string[];
  logoUrl?: string | null;
  brandColor?: string | null;
  supportEmail?: string | null;
  monthlyRecurringRevenue?: number;
}

export interface UpdateClientStatusInput {
  status: "trial" | "active" | "suspended" | "revoked";
}

export interface ClientMobileBranding {
  tenantSlug: string;
  appName: string;
  primaryLabel: string;
  secondaryLabel: string;
  tagline: string;
  logoText: string;
  logoUrl?: string | null;
  logoAssetPath?: string | null;
  logoBackgroundColor: string;
  logoForegroundColor: string;
  supportEmail?: string | null;
  primaryColor: string;
  accentColor: string;
  termsUrl?: string | null;
  privacyUrl?: string | null;
  shareMessage?: string | null;
  youtubeUrl?: string | null;
  socialLinksUrl?: string | null;
  updatedAt: string;
}

export interface UpdateClientMobileBrandingInput {
  appName?: string | null;
  primaryLabel?: string | null;
  secondaryLabel?: string | null;
  tagline?: string | null;
  logoText?: string | null;
  logoUrl?: string | null;
  logoAssetPath?: string | null;
  logoBackgroundColor?: string | null;
  logoForegroundColor?: string | null;
  supportEmail?: string | null;
  primaryColor?: string | null;
  accentColor?: string | null;
  termsUrl?: string | null;
  privacyUrl?: string | null;
  shareMessage?: string | null;
  youtubeUrl?: string | null;
  socialLinksUrl?: string | null;
}

export interface ClientCourseGovernance {
  tenantSlug: string;
  subscriptionLabel: string;
  canManageCourses: boolean;
  restrictGoals: boolean;
  allowedGoals: string[];
  restrictCourseTypes: boolean;
  allowedCourseTypes: Array<"recorded" | "live" | "hybrid" | "test_series">;
  restrictVisibilities: boolean;
  allowedVisibilities: Array<"public" | "batch" | "paid">;
  maxCourses?: number | null;
  updatedAt: string;
}

export interface UpdateClientCourseGovernanceInput {
  subscriptionLabel?: string | null;
  canManageCourses?: boolean;
  restrictGoals?: boolean;
  allowedGoals?: string[] | null;
  restrictCourseTypes?: boolean;
  allowedCourseTypes?: Array<"recorded" | "live" | "hybrid" | "test_series"> | null;
  restrictVisibilities?: boolean;
  allowedVisibilities?: Array<"public" | "batch" | "paid"> | null;
  maxCourses?: number | null;
}

class UpstreamServiceError extends Error {
  statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

const tenantServiceBaseUrl = process.env.TENANT_MANAGEMENT_SERVICE_URL ?? "http://localhost:8083";

async function requestJson<T>(pathname: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${tenantServiceBaseUrl}${pathname}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const responseText = await response.text();
  const payload = responseText ? (JSON.parse(responseText) as T & { message?: string }) : null;

  if (!response.ok) {
    const message = payload && typeof payload === "object" && "message" in payload && payload.message
      ? String(payload.message)
      : `Tenant management service returned HTTP ${response.status}`;

    throw new UpstreamServiceError(response.status, message);
  }

  return payload as T;
}

export function isUpstreamServiceError(error: unknown): error is UpstreamServiceError {
  return error instanceof UpstreamServiceError;
}

export async function listClients(): Promise<PlatformClient[]> {
  const response = await requestJson<{ items: PlatformClient[] }>("/tenants");
  return response.items;
}

export async function createClient(input: CreateClientInput): Promise<PlatformClient> {
  const response = await requestJson<{ tenant: PlatformClient }>("/tenants", {
    method: "POST",
    body: JSON.stringify(input),
  });

  return response.tenant;
}

export async function updateClient(slug: string, input: UpdateClientInput): Promise<PlatformClient> {
  const response = await requestJson<{ tenant: PlatformClient }>(`/tenants/${encodeURIComponent(slug)}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });

  return response.tenant;
}

export async function updateClientStatus(slug: string, input: UpdateClientStatusInput): Promise<PlatformClient> {
  const response = await requestJson<{ tenant: PlatformClient }>(`/tenants/${encodeURIComponent(slug)}/status`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });

  return response.tenant;
}

export async function getClientMobileBranding(slug: string): Promise<ClientMobileBranding> {
  const response = await requestJson<{ branding: ClientMobileBranding }>(
    `/tenants/${encodeURIComponent(slug)}/mobile-branding`,
  );

  return response.branding;
}

export async function updateClientMobileBranding(
  slug: string,
  input: UpdateClientMobileBrandingInput,
): Promise<ClientMobileBranding> {
  const response = await requestJson<{ branding: ClientMobileBranding }>(
    `/tenants/${encodeURIComponent(slug)}/mobile-branding`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
  );

  return response.branding;
}

export async function getClientCourseGovernance(slug: string): Promise<ClientCourseGovernance> {
  const response = await requestJson<{ governance: ClientCourseGovernance }>(
    `/tenants/${encodeURIComponent(slug)}/course-governance`,
  );

  return response.governance;
}

export async function updateClientCourseGovernance(
  slug: string,
  input: UpdateClientCourseGovernanceInput,
): Promise<ClientCourseGovernance> {
  const response = await requestJson<{ governance: ClientCourseGovernance }>(
    `/tenants/${encodeURIComponent(slug)}/course-governance`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
  );

  return response.governance;
}
