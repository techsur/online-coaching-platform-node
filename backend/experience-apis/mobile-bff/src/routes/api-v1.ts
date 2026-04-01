import { readJsonBody, sendJson, type RouteContext } from "../app/http";
import { fetchAnnouncements, fetchCourseGoals, fetchTenantMobileBranding } from "../app/backend-clients";
import { createMobileSession, getProfileForTenant, type MobileLoginInput } from "../domain/mobile-auth";
import { buildMobileHomeExperience } from "../domain/mobile-home";
import { buildModuleFeed } from "../domain/module-feed";
import { applyBrandingOverride, getTenantMobileExperienceConfig } from "../domain/white-label-config";

function resolveTenantSlug(context: RouteContext, fallback = "demo"): string {
  return (
    String(context.req.headers["x-tenant-slug"] ?? "") ||
    context.url.searchParams.get("tenantSlug") ||
    fallback
  );
}

export async function handleApiV1Routes(context: RouteContext): Promise<boolean> {
  if (context.req.method === "GET" && context.url.pathname === "/api/v1/config") {
    const tenantSlug = resolveTenantSlug(context);
    const config = applyBrandingOverride(
      getTenantMobileExperienceConfig(tenantSlug),
      await fetchTenantMobileBranding(tenantSlug),
    );
    const [announcements, courseGoals] = await Promise.all([
      fetchAnnouncements(tenantSlug),
      fetchCourseGoals(tenantSlug),
    ]);
    const goals = (courseGoals ?? [])
      .map((item) => item.goal.trim())
      .filter(Boolean);

    sendJson(context.res, 200, {
      tenantSlug,
      branding: config.branding,
      login: config.login,
      labels: config.labels,
      user: config.user,
      goals: goals.length > 0 ? goals : config.goals,
      selectedGoal: goals.includes(config.selectedGoal) ? config.selectedGoal : (goals[0] ?? config.selectedGoal),
      drawerItems: config.drawerItems,
      bottomNavigation: config.bottomNavigation,
      quickAccess: config.quickAccess,
      notifications: (announcements ?? []).filter((item) => item.kind === "notification"),
      notices: (announcements ?? []).filter((item) => item.kind === "notice"),
    });
    return true;
  }

  if (context.req.method === "POST" && context.url.pathname === "/api/v1/auth/login") {
    try {
      const payload = (await readJsonBody<MobileLoginInput>(context.req)) ?? null;
      if (!payload) {
        sendJson(context.res, 400, { message: "identifier and password are required" });
        return true;
      }

      const session = createMobileSession({
        ...payload,
        tenantSlug: payload.tenantSlug ?? resolveTenantSlug(context),
      });
      sendJson(context.res, 200, session);
    }
    catch (error) {
      sendJson(context.res, 400, { message: error instanceof Error ? error.message : "Unable to login" });
    }

    return true;
  }

  if (context.req.method === "GET" && context.url.pathname === "/api/v1/user/profile") {
    const tenantSlug = resolveTenantSlug(context);
    sendJson(context.res, 200, getProfileForTenant(tenantSlug));
    return true;
  }

  if (context.req.method === "GET" && context.url.pathname === "/api/v1/mobile/home") {
    const tenantSlug = resolveTenantSlug(context);
    const goal = context.url.searchParams.get("goal");
    sendJson(context.res, 200, await buildMobileHomeExperience(tenantSlug, goal));
    return true;
  }

  if (context.req.method === "GET" && context.url.pathname === "/api/v1/live-classes") {
    const tenantSlug = resolveTenantSlug(context);
    const homeExperience = await buildMobileHomeExperience(tenantSlug, context.url.searchParams.get("goal"));
    sendJson(context.res, 200, { items: homeExperience.sections.liveClasses });
    return true;
  }

  if (context.req.method === "GET" && context.url.pathname === "/api/v1/notes") {
    const tenantSlug = resolveTenantSlug(context);
    const homeExperience = await buildMobileHomeExperience(tenantSlug, context.url.searchParams.get("goal"));
    sendJson(context.res, 200, { items: homeExperience.sections.materials });
    return true;
  }

  if (context.req.method === "GET" && context.url.pathname === "/api/v1/notifications") {
    const tenantSlug = resolveTenantSlug(context);
    const announcements = await fetchAnnouncements(tenantSlug);
    sendJson(context.res, 200, {
      items: (announcements ?? []).filter((item) => item.kind === "notification"),
    });
    return true;
  }

  const moduleMatch = context.url.pathname.match(/^\/api\/v1\/modules\/([^/]+)$/);
  if (context.req.method === "GET" && moduleMatch) {
    const tenantSlug = resolveTenantSlug(context);
    const moduleId = decodeURIComponent(moduleMatch[1]);
    const goal = context.url.searchParams.get("goal");

    try {
      sendJson(context.res, 200, await buildModuleFeed(tenantSlug, moduleId, goal));
    }
    catch (error) {
      sendJson(context.res, 502, {
        message: error instanceof Error ? error.message : "Unable to load mobile module feed",
      });
    }

    return true;
  }

  return false;
}
