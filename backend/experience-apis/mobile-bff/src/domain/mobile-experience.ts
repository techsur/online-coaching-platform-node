import { getTenantMobileExperienceConfig, listConfiguredMobileTenants } from "./white-label-config";

export function getMobileExperience() {
  const demoConfig = getTenantMobileExperienceConfig("demo");

  return {
    service: "mobile-bff",
    message: "White-label mobile BFF for Flutter learner apps.",
    endpoints: [
      "/api/v1/config",
      "/api/v1/auth/login",
      "/api/v1/user/profile",
      "/api/v1/mobile/home",
      "/api/v1/live-classes",
      "/api/v1/notes",
      "/api/v1/notifications",
      "/api/v1/modules/:moduleId",
    ],
    configuredTenants: listConfiguredMobileTenants(),
    defaultTenantBranding: demoConfig.branding,
  };
}
