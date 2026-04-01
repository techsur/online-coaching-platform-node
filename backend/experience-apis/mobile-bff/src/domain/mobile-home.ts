import {
  fetchAnnouncements,
  fetchCourseGoals,
  fetchLearnerHome,
  fetchLiveClasses,
  fetchMaterials,
  fetchTenantMobileBranding,
} from "../app/backend-clients";
import { applyBrandingOverride, getTenantMobileExperienceConfig } from "./white-label-config";

function resolveSelectedGoal(goals: string[], requestedGoal: string | null, configuredGoal: string): string {
  if (requestedGoal && goals.includes(requestedGoal)) {
    return requestedGoal;
  }

  return goals.includes(configuredGoal) ? configuredGoal : goals[0] ?? "General";
}

function pickBannersForGoal(
  banners: ReturnType<typeof getTenantMobileExperienceConfig>["banners"],
  selectedGoal: string,
) {
  const goalScoped = banners.filter((banner) => !banner.goal || banner.goal === selectedGoal);
  return goalScoped.length > 0 ? goalScoped : banners;
}

function resolveGoalOptions(
  configuredGoals: string[],
  fetchedGoals: Array<{ goal: string }> | null,
): string[] {
  const runtimeGoals = (fetchedGoals ?? [])
    .map((item) => item.goal.trim())
    .filter(Boolean);

  return runtimeGoals.length > 0 ? runtimeGoals : configuredGoals;
}

export async function buildMobileHomeExperience(tenantSlug: string, requestedGoal: string | null) {
  const tenantConfig = applyBrandingOverride(
    getTenantMobileExperienceConfig(tenantSlug),
    await fetchTenantMobileBranding(tenantSlug),
  );

  const [announcements, courseGoals, learnerHome, liveClasses, materials] = await Promise.all([
    fetchAnnouncements(tenantSlug),
    fetchCourseGoals(tenantSlug),
    fetchLearnerHome(tenantSlug),
    fetchLiveClasses(tenantSlug),
    fetchMaterials(tenantSlug),
  ]);
  const goals = resolveGoalOptions(tenantConfig.goals, courseGoals);
  const selectedGoal = resolveSelectedGoal(goals, requestedGoal, tenantConfig.selectedGoal);

  const notificationItems = (announcements ?? []).filter((item) => item.kind === "notification");
  const noticeItems = (announcements ?? []).filter((item) => item.kind === "notice");

  const effectiveLiveClasses = liveClasses && liveClasses.length > 0
    ? liveClasses.map((item) => ({
        id: item.id,
        title: item.title,
        faculty: item.faculty,
        startsAt: item.startsAt,
        joinUrl: item.joinUrl,
        provider: item.provider,
      }))
    : [];

  const effectiveMaterials = materials && materials.length > 0
    ? materials.map((item) => ({
        id: item.id,
        title: item.title,
        materialType: item.materialType,
        courseName: item.courseName,
        visibility: item.visibility,
        assetUrl: item.assetUrl,
        isDownloadable: item.isDownloadable,
      }))
    : [];

  return {
    tenantSlug,
    branding: tenantConfig.branding,
    user: tenantConfig.user,
    login: tenantConfig.login,
    goals,
    selectedGoal,
    drawerItems: tenantConfig.drawerItems,
    bottomNavigation: tenantConfig.bottomNavigation,
    quickAccess: tenantConfig.quickAccess,
    banners: pickBannersForGoal(tenantConfig.banners, selectedGoal),
    notifications: notificationItems,
    notices: noticeItems,
    sections: {
      hero: learnerHome?.page?.hero ?? null,
      featuredModules: learnerHome?.page?.featuredModules ?? tenantConfig.contentFallback.featuredModules,
      liveClasses: effectiveLiveClasses,
      materials: effectiveMaterials,
    },
  };
}
