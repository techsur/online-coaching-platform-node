import { readJsonBody, sendJson, type RouteContext } from "../app/http";
import { catalogOverview } from "../domain/catalog-overview.ts";
import type { CreateCourseInput, UpdateCourseInput } from "../domain/course";
import {
  addCourse,
  deleteCourse,
  getCourseConstraints,
  listCourseGoals,
  listCourses,
  updateCourse,
} from "../repositories/course-repository";

export async function handlePrimaryRoute(context: RouteContext): Promise<boolean> {
  if (context.req.method === "GET" && context.url.pathname === "/courses") {
    const tenantSlug = context.url.searchParams.get("tenantSlug") ?? undefined;
    sendJson(context.res, 200, { items: await listCourses(tenantSlug) });
    return true;
  }

  if (context.req.method === "POST" && context.url.pathname === "/courses") {
    const payload = (await readJsonBody<CreateCourseInput>(context.req)) ?? null;

    if (!payload?.tenantSlug || !payload.title || !payload.courseType || !payload.goal) {
      sendJson(context.res, 400, { message: "tenantSlug, title, courseType, and goal are required" });
      return true;
    }

    try {
      const course = await addCourse(payload);
      sendJson(context.res, 201, { message: "Course created", course });
    }
    catch (error) {
      sendJson(context.res, 400, {
        message: error instanceof Error ? error.message : "Unable to create course",
      });
    }

    return true;
  }

  if (context.req.method === "GET" && context.url.pathname === "/goals") {
    const tenantSlug = context.url.searchParams.get("tenantSlug") ?? undefined;
    sendJson(context.res, 200, { items: await listCourseGoals(tenantSlug) });
    return true;
  }

  if (context.req.method === "GET" && context.url.pathname === "/constraints") {
    const tenantSlug = context.url.searchParams.get("tenantSlug") ?? "";

    if (!tenantSlug) {
      sendJson(context.res, 400, { message: "tenantSlug is required" });
      return true;
    }

    try {
      const governance = await getCourseConstraints(tenantSlug);
      sendJson(context.res, 200, { governance });
    }
    catch (error) {
      sendJson(context.res, 404, {
        message: error instanceof Error ? error.message : "Unable to load course governance",
      });
    }

    return true;
  }

  const courseMatch = context.url.pathname.match(/^\/courses\/([^/]+)$/);
  if (courseMatch && context.req.method === "PATCH") {
    const courseId = decodeURIComponent(courseMatch[1]);
    const payload = (await readJsonBody<UpdateCourseInput>(context.req)) ?? null;

    if (!payload?.tenantSlug) {
      sendJson(context.res, 400, { message: "tenantSlug is required" });
      return true;
    }

    try {
      const course = await updateCourse(courseId, payload);
      sendJson(context.res, 200, { message: "Course updated", course });
    }
    catch (error) {
      sendJson(context.res, error instanceof Error && error.message === "Course not found." ? 404 : 400, {
        message: error instanceof Error ? error.message : "Unable to update course",
      });
    }

    return true;
  }

  if (courseMatch && context.req.method === "DELETE") {
    const courseId = decodeURIComponent(courseMatch[1]);
    const tenantSlug = context.url.searchParams.get("tenantSlug") ?? "";

    if (!tenantSlug) {
      sendJson(context.res, 400, { message: "tenantSlug is required" });
      return true;
    }

    try {
      const removed = await deleteCourse(courseId, tenantSlug);
      if (!removed) {
        sendJson(context.res, 404, { message: "Course not found" });
        return true;
      }

      sendJson(context.res, 200, { message: "Course deleted" });
    }
    catch (error) {
      sendJson(context.res, 400, {
        message: error instanceof Error ? error.message : "Unable to delete course",
      });
    }

    return true;
  }

  if (context.url.pathname === "/" || context.url.pathname === "/capabilities") {
    sendJson(context.res, 200, {
      ...catalogOverview,
      endpoints: ["/courses", "/goals", "/constraints"],
    });
    return true;
  }

  return false;
}
