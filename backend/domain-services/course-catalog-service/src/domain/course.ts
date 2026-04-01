export type CourseType = "recorded" | "live" | "hybrid" | "test_series";
export type CourseVisibility = "public" | "batch" | "paid";

export interface Course {
  id: string;
  tenantSlug: string;
  title: string;
  subtitle: string;
  summary: string;
  description: string;
  educator: string;
  timetableText: string;
  courseType: CourseType;
  visibility: CourseVisibility;
  goal: string;
  priceLabel: string;
  priceInr: number;
  isFree: boolean;
  isEnrolled: boolean;
  landingUrl: string;
  badge?: string;
}

export interface CourseGoal {
  goal: string;
  courseCount: number;
}

export interface CreateCourseInput {
  tenantSlug: string;
  title: string;
  subtitle?: string;
  summary?: string;
  description?: string;
  educator?: string;
  timetableText?: string;
  courseType: CourseType;
  visibility?: CourseVisibility;
  goal: string;
  priceLabel?: string;
  priceInr?: number;
  isFree?: boolean;
  isEnrolled?: boolean;
  landingUrl?: string;
  badge?: string;
}

export interface UpdateCourseInput extends Partial<Omit<CreateCourseInput, "tenantSlug">> {
  tenantSlug: string;
}
