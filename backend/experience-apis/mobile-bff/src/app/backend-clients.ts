export interface LearnerHomePayload {
  tenantSlug: string;
  page?: {
    hero?: {
      heading?: string;
      cta?: string;
    };
    featuredModules?: string[];
    upcomingLiveClasses?: Array<{
      title: string;
      startsAt: string;
    }>;
  };
}

export interface LiveClassPayload {
  id: string;
  tenantSlug: string;
  title: string;
  provider: string;
  startsAt: string;
  endsAt: string;
  faculty: string;
  joinUrl: string;
}

export interface MaterialPayload {
  id: string;
  tenantSlug: string;
  title: string;
  materialType: string;
  courseName: string;
  visibility: string;
  assetUrl: string;
  isDownloadable: boolean;
}

export interface CoursePayload {
  id: string;
  tenantSlug: string;
  title: string;
  subtitle: string;
  summary: string;
  description: string;
  educator: string;
  timetableText: string;
  courseType: string;
  visibility: string;
  goal: string;
  priceLabel: string;
  priceInr: number;
  isFree: boolean;
  isEnrolled: boolean;
  landingUrl: string;
  badge?: string;
}

export interface CourseGoalPayload {
  goal: string;
  courseCount: number;
}

export interface MobileTenantBrandingPayload {
  appName?: string;
  primaryLabel?: string;
  secondaryLabel?: string;
  tagline?: string;
  logoText?: string;
  logoUrl?: string | null;
  logoAssetPath?: string | null;
  logoBackgroundColor?: string;
  logoForegroundColor?: string;
  supportEmail?: string | null;
  primaryColor?: string;
  accentColor?: string;
  termsUrl?: string | null;
  privacyUrl?: string | null;
  shareMessage?: string | null;
  youtubeUrl?: string | null;
  socialLinksUrl?: string | null;
}

export interface AnnouncementPayload {
  id: string;
  tenantSlug: string;
  kind: "notice" | "notification";
  title: string;
  message: string;
  createdAt: string;
}

const learnerBffBaseUrl = process.env.LEARNER_BFF_URL ?? "http://localhost:8093";
const liveClassServiceBaseUrl = process.env.LIVE_CLASS_SERVICE_URL ?? "http://localhost:8086";
const learningContentServiceBaseUrl = process.env.LEARNING_CONTENT_SERVICE_URL ?? "http://localhost:8085";
const tenantManagementServiceBaseUrl = process.env.TENANT_MANAGEMENT_SERVICE_URL ?? "http://localhost:8083";
const courseCatalogServiceBaseUrl = process.env.COURSE_CATALOG_SERVICE_URL ?? "http://localhost:8084";
const notificationServiceBaseUrl = process.env.NOTIFICATION_SERVICE_URL ?? "http://localhost:8089";

async function requestJson<T>(url: string, init?: RequestInit): Promise<T | null> {
  try {
    const response = await fetch(url, init);
    if (!response.ok) {
      return null;
    }

    return (await response.json()) as T;
  }
  catch {
    return null;
  }
}

export async function fetchLearnerHome(tenantSlug: string): Promise<LearnerHomePayload | null> {
  return requestJson<LearnerHomePayload>(`${learnerBffBaseUrl}/home`, {
    headers: {
      "x-tenant-slug": tenantSlug,
    },
  });
}

export async function fetchLiveClasses(tenantSlug: string): Promise<LiveClassPayload[] | null> {
  const response = await requestJson<{ items: LiveClassPayload[] }>(
    `${liveClassServiceBaseUrl}/sessions?tenantSlug=${encodeURIComponent(tenantSlug)}`,
  );

  return response?.items ?? null;
}

export async function fetchMaterials(tenantSlug: string): Promise<MaterialPayload[] | null> {
  const response = await requestJson<{ items: MaterialPayload[] }>(
    `${learningContentServiceBaseUrl}/materials?tenantSlug=${encodeURIComponent(tenantSlug)}`,
  );

  return response?.items ?? null;
}

export async function fetchCourses(tenantSlug: string): Promise<CoursePayload[] | null> {
  const response = await requestJson<{ items: CoursePayload[] }>(
    `${courseCatalogServiceBaseUrl}/courses?tenantSlug=${encodeURIComponent(tenantSlug)}`,
  );

  return response?.items ?? null;
}

export async function fetchCourseGoals(tenantSlug: string): Promise<CourseGoalPayload[] | null> {
  const response = await requestJson<{ items: CourseGoalPayload[] }>(
    `${courseCatalogServiceBaseUrl}/goals?tenantSlug=${encodeURIComponent(tenantSlug)}`,
  );

  return response?.items ?? null;
}

export async function fetchTenantMobileBranding(tenantSlug: string): Promise<MobileTenantBrandingPayload | null> {
  const response = await requestJson<{ branding: MobileTenantBrandingPayload }>(
    `${tenantManagementServiceBaseUrl}/tenants/${encodeURIComponent(tenantSlug)}/mobile-branding`,
  );

  return response?.branding ?? null;
}

export async function fetchAnnouncements(tenantSlug: string): Promise<AnnouncementPayload[] | null> {
  const response = await requestJson<{ items: AnnouncementPayload[] }>(
    `${notificationServiceBaseUrl}/announcements?tenantSlug=${encodeURIComponent(tenantSlug)}`,
  );

  return response?.items ?? null;
}
