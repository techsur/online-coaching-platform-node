import { readJsonBody, sendJson, type RouteContext } from "../app/http";
import {
  countInstituteLiveClasses,
  countInstituteMaterials,
  createInstituteCourse,
  deleteInstituteCourse,
  getInstituteCourseGovernance,
  isUpstreamServiceError,
  listInstituteCourses,
  listInstituteGoals,
  updateInstituteCourse,
  type CreateInstituteCourseInput,
  type UpdateInstituteCourseInput,
} from "../app/course-catalog-client";
import { buildInstituteDashboard } from "../domain/institute-dashboard";

export function resolveTenantSlug(context: RouteContext): string {
  return String(context.req.headers["x-tenant-slug"] ?? context.url.searchParams.get("tenantSlug") ?? "demo");
}

function sendUpstreamError(context: RouteContext, error: unknown): void {
  if (isUpstreamServiceError(error)) {
    sendJson(context.res, error.statusCode, { message: error.message });
    return;
  }

  sendJson(context.res, 502, { message: error instanceof Error ? error.message : "Upstream request failed" });
}

export async function handleDashboardRoute(context: RouteContext, tenantSlug: string): Promise<boolean> {
  if ((context.url.pathname === "/" || context.url.pathname === "/dashboard") && context.req.method === "GET") {
    try {
      const [courseGovernance, courses, goals, liveClassCount, materialCount] = await Promise.all([
        getInstituteCourseGovernance(tenantSlug),
        listInstituteCourses(tenantSlug),
        listInstituteGoals(tenantSlug),
        countInstituteLiveClasses(tenantSlug),
        countInstituteMaterials(tenantSlug),
      ]);

      sendJson(context.res, 200, buildInstituteDashboard(
        tenantSlug,
        courses,
        goals,
        liveClassCount,
        materialCount,
        courseGovernance,
      ));
    }
    catch (error) {
      sendUpstreamError(context, error);
    }

    return true;
  }

  if (context.url.pathname === "/courses" && context.req.method === "GET") {
    try {
      sendJson(context.res, 200, { items: await listInstituteCourses(tenantSlug) });
    }
    catch (error) {
      sendUpstreamError(context, error);
    }

    return true;
  }

  if (context.url.pathname === "/goals" && context.req.method === "GET") {
    try {
      sendJson(context.res, 200, { items: await listInstituteGoals(tenantSlug) });
    }
    catch (error) {
      sendUpstreamError(context, error);
    }

    return true;
  }

  if (context.url.pathname === "/courses" && context.req.method === "POST") {
    try {
      const payload = (await readJsonBody<CreateInstituteCourseInput>(context.req)) ?? null;
      if (!payload?.title || !payload.courseType || !payload.goal) {
        sendJson(context.res, 400, { message: "title, courseType, and goal are required" });
        return true;
      }

      const course = await createInstituteCourse({
        ...payload,
        tenantSlug,
      });
      sendJson(context.res, 201, { message: "Course created.", course });
    }
    catch (error) {
      sendUpstreamError(context, error);
    }

    return true;
  }

  const courseMatch = context.url.pathname.match(/^\/courses\/([^/]+)$/);
  if (courseMatch && context.req.method === "PATCH") {
    try {
      const payload = (await readJsonBody<UpdateInstituteCourseInput>(context.req)) ?? {};
      const course = await updateInstituteCourse(decodeURIComponent(courseMatch[1]), {
        ...payload,
        tenantSlug,
      });
      sendJson(context.res, 200, { message: "Course updated.", course });
    }
    catch (error) {
      sendUpstreamError(context, error);
    }

    return true;
  }

  if (courseMatch && context.req.method === "DELETE") {
    try {
      await deleteInstituteCourse(decodeURIComponent(courseMatch[1]), tenantSlug);
      sendJson(context.res, 200, { message: "Course deleted." });
    }
    catch (error) {
      sendUpstreamError(context, error);
    }

    return true;
  }

  return false;
}
