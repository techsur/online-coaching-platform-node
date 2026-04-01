import type {
  InstituteCourse,
  InstituteCourseGoal,
  InstituteCourseGovernance,
} from "../app/course-catalog-client";

export interface InstituteDashboardPayload {
  tenantSlug: string;
  tenantLabel: string;
  overview: {
    courseCount: number;
    goalCount: number;
    liveClassCount: number;
    materialCount: number;
  };
  goals: InstituteCourseGoal[];
  courses: InstituteCourse[];
  courseGovernance: InstituteCourseGovernance;
}

function titleFromSlug(tenantSlug: string): string {
  return tenantSlug
    .split(/[-_]/g)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function buildInstituteDashboard(
  tenantSlug: string,
  courses: InstituteCourse[],
  goals: InstituteCourseGoal[],
  liveClassCount: number,
  materialCount: number,
  courseGovernance: InstituteCourseGovernance,
): InstituteDashboardPayload {
  return {
    tenantSlug,
    tenantLabel: titleFromSlug(tenantSlug),
    overview: {
      courseCount: courses.length,
      goalCount: goals.length,
      liveClassCount,
      materialCount,
    },
    goals,
    courses,
    courseGovernance,
  };
}
