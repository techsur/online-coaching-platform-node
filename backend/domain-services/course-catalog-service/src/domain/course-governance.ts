import type { CourseType, CourseVisibility } from "./course";

export interface CourseGovernancePolicy {
  tenantSlug: string;
  subscriptionLabel: string;
  canManageCourses: boolean;
  restrictGoals: boolean;
  allowedGoals: string[];
  restrictCourseTypes: boolean;
  allowedCourseTypes: CourseType[];
  restrictVisibilities: boolean;
  allowedVisibilities: CourseVisibility[];
  maxCourses?: number | null;
  currentCourseCount: number;
  remainingCourseSlots?: number | null;
  updatedAt: string;
}
