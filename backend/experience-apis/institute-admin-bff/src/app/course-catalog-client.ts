export interface InstituteCourse {
  id: string;
  tenantSlug: string;
  title: string;
  subtitle: string;
  summary: string;
  description: string;
  educator: string;
  timetableText: string;
  courseType: "recorded" | "live" | "hybrid" | "test_series";
  visibility: "public" | "batch" | "paid";
  goal: string;
  priceLabel: string;
  priceInr: number;
  isFree: boolean;
  isEnrolled: boolean;
  landingUrl: string;
  badge?: string;
}

export interface InstituteCourseGoal {
  goal: string;
  courseCount: number;
}

export interface InstituteCourseGovernance {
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
  currentCourseCount: number;
  remainingCourseSlots?: number | null;
  updatedAt: string;
}

export interface CreateInstituteCourseInput {
  tenantSlug: string;
  title: string;
  subtitle?: string;
  summary?: string;
  description?: string;
  educator?: string;
  timetableText?: string;
  courseType: "recorded" | "live" | "hybrid" | "test_series";
  visibility?: "public" | "batch" | "paid";
  goal: string;
  priceLabel?: string;
  priceInr?: number;
  isFree?: boolean;
  isEnrolled?: boolean;
  landingUrl?: string;
  badge?: string;
}

export interface UpdateInstituteCourseInput extends Partial<Omit<CreateInstituteCourseInput, "tenantSlug">> {
  tenantSlug: string;
}

class UpstreamServiceError extends Error {
  statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

const courseCatalogServiceBaseUrl = process.env.COURSE_CATALOG_SERVICE_URL ?? "http://localhost:8084";
const learningContentServiceBaseUrl = process.env.LEARNING_CONTENT_SERVICE_URL ?? "http://localhost:8085";
const liveClassServiceBaseUrl = process.env.LIVE_CLASS_SERVICE_URL ?? "http://localhost:8086";

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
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
      : `Upstream request failed with HTTP ${response.status}`;

    throw new UpstreamServiceError(response.status, message);
  }

  return payload as T;
}

export function isUpstreamServiceError(error: unknown): error is UpstreamServiceError {
  return error instanceof UpstreamServiceError;
}

export async function listInstituteCourses(tenantSlug: string): Promise<InstituteCourse[]> {
  const response = await requestJson<{ items: InstituteCourse[] }>(
    `${courseCatalogServiceBaseUrl}/courses?tenantSlug=${encodeURIComponent(tenantSlug)}`,
  );

  return response.items;
}

export async function listInstituteGoals(tenantSlug: string): Promise<InstituteCourseGoal[]> {
  const response = await requestJson<{ items: InstituteCourseGoal[] }>(
    `${courseCatalogServiceBaseUrl}/goals?tenantSlug=${encodeURIComponent(tenantSlug)}`,
  );

  return response.items;
}

export async function createInstituteCourse(input: CreateInstituteCourseInput): Promise<InstituteCourse> {
  const response = await requestJson<{ course: InstituteCourse }>(`${courseCatalogServiceBaseUrl}/courses`, {
    method: "POST",
    body: JSON.stringify(input),
  });

  return response.course;
}

export async function getInstituteCourseGovernance(tenantSlug: string): Promise<InstituteCourseGovernance> {
  const response = await requestJson<{ governance: InstituteCourseGovernance }>(
    `${courseCatalogServiceBaseUrl}/constraints?tenantSlug=${encodeURIComponent(tenantSlug)}`,
  );

  return response.governance;
}

export async function updateInstituteCourse(
  courseId: string,
  input: UpdateInstituteCourseInput,
): Promise<InstituteCourse> {
  const response = await requestJson<{ course: InstituteCourse }>(
    `${courseCatalogServiceBaseUrl}/courses/${encodeURIComponent(courseId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
  );

  return response.course;
}

export async function deleteInstituteCourse(courseId: string, tenantSlug: string): Promise<void> {
  await requestJson<{ message: string }>(
    `${courseCatalogServiceBaseUrl}/courses/${encodeURIComponent(courseId)}?tenantSlug=${encodeURIComponent(tenantSlug)}`,
    {
      method: "DELETE",
    },
  );
}

export async function countInstituteMaterials(tenantSlug: string): Promise<number> {
  const response = await requestJson<{ items: Array<{ id: string }> }>(
    `${learningContentServiceBaseUrl}/materials?tenantSlug=${encodeURIComponent(tenantSlug)}`,
  );

  return response.items.length;
}

export async function countInstituteLiveClasses(tenantSlug: string): Promise<number> {
  const response = await requestJson<{ items: Array<{ id: string }> }>(
    `${liveClassServiceBaseUrl}/sessions?tenantSlug=${encodeURIComponent(tenantSlug)}`,
  );

  return response.items.length;
}
