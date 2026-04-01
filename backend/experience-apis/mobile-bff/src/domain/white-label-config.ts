import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export interface MobileBrandingConfig {
  appName: string;
  primaryLabel: string;
  secondaryLabel: string;
  tagline: string;
  logoText: string;
  logoUrl?: string | null;
  logoAssetPath?: string | null;
  logoBackgroundColor: string;
  logoForegroundColor: string;
  supportEmail: string;
  primaryColor: string;
  accentColor: string;
  termsUrl: string;
  privacyUrl: string;
  shareMessage: string;
  youtubeUrl: string;
  socialLinksUrl: string;
}

export interface MobileLoginConfig {
  title: string;
  subtitle: string;
  helpText: string;
  rememberMeLabel: string;
  forgotPasswordLabel: string;
  signInLabel: string;
  signUpPrompt: string;
}

export interface MobileLabelsConfig {
  goalSelectorTitle: string;
  quickAccessTitle: string;
  liveClassesTitle: string;
  materialsTitle: string;
  noticeBoardTitle: string;
  searchTapMessage: string;
  profileTapMessage: string;
  joinButtonLabel: string;
}

export interface MobileUserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatarUrl: string | null;
}

export interface MobileActionConfig {
  id: string;
  title: string;
  iconKey: string;
  colorHex?: string;
  badgeCount?: number;
  actionType?: string;
  target?: string;
  tapMessage?: string;
}

export interface MobileBannerConfig {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  tag?: string;
  originalPrice?: string;
  discountedPrice?: string;
  buttonText?: string;
  backgroundColor?: string;
  textColor?: string;
  goal?: string;
}

export interface MobileNotificationConfig {
  id: string;
  title: string;
  message: string;
  createdAt: string;
}

export interface MobileNoticeConfig {
  id: string;
  title: string;
  message: string;
  createdAt: string;
}

export interface MobileFallbackLiveClass {
  id: string;
  title: string;
  faculty: string;
  startsAt: string;
  joinUrl: string;
}

export interface MobileFallbackMaterial {
  id: string;
  title: string;
  materialType: string;
  courseName: string;
}

export interface MobileContentFallbackConfig {
  featuredModules: string[];
  liveClasses: MobileFallbackLiveClass[];
  materials: MobileFallbackMaterial[];
}

export interface TenantMobileExperienceConfig {
  branding: MobileBrandingConfig;
  login: MobileLoginConfig;
  labels: MobileLabelsConfig;
  user: MobileUserProfile;
  goals: string[];
  selectedGoal: string;
  drawerItems: MobileActionConfig[];
  bottomNavigation: MobileActionConfig[];
  quickAccess: MobileActionConfig[];
  banners: MobileBannerConfig[];
  notifications: MobileNotificationConfig[];
  notices: MobileNoticeConfig[];
  contentFallback: MobileContentFallbackConfig;
}

export type MobileBrandingOverride = Partial<MobileBrandingConfig>;

interface WhiteLabelConfigFile {
  defaults: TenantMobileExperienceConfig;
  tenants: Record<string, Partial<TenantMobileExperienceConfig>>;
}

const configFilePath = join(
  dirname(fileURLToPath(import.meta.url)),
  "../../../../../config/mobile/learner-mobile-white-label.json",
);

function readConfigFile(): WhiteLabelConfigFile {
  if (!existsSync(configFilePath)) {
    throw new Error(`Missing mobile white-label config file at ${configFilePath}`);
  }

  return JSON.parse(readFileSync(configFilePath, "utf8")) as WhiteLabelConfigFile;
}

function mergeTenantConfig(
  defaults: TenantMobileExperienceConfig,
  override: Partial<TenantMobileExperienceConfig> | undefined,
): TenantMobileExperienceConfig {
  return {
    ...defaults,
    ...override,
    branding: { ...defaults.branding, ...(override?.branding ?? {}) },
    login: { ...defaults.login, ...(override?.login ?? {}) },
    labels: { ...defaults.labels, ...(override?.labels ?? {}) },
    user: { ...defaults.user, ...(override?.user ?? {}) },
    goals: override?.goals ?? defaults.goals,
    selectedGoal: override?.selectedGoal ?? defaults.selectedGoal,
    drawerItems: override?.drawerItems ?? defaults.drawerItems,
    bottomNavigation: override?.bottomNavigation ?? defaults.bottomNavigation,
    quickAccess: override?.quickAccess ?? defaults.quickAccess,
    banners: override?.banners ?? defaults.banners,
    notifications: override?.notifications ?? defaults.notifications,
    notices: override?.notices ?? defaults.notices,
    contentFallback: {
      ...defaults.contentFallback,
      ...(override?.contentFallback ?? {}),
      featuredModules: override?.contentFallback?.featuredModules ?? defaults.contentFallback.featuredModules,
      liveClasses: override?.contentFallback?.liveClasses ?? defaults.contentFallback.liveClasses,
      materials: override?.contentFallback?.materials ?? defaults.contentFallback.materials,
    },
  };
}

function replaceTemplatedTargets(action: MobileActionConfig, branding: MobileBrandingConfig): MobileActionConfig {
  const target = action.target
    ?.replace("{{branding.termsUrl}}", branding.termsUrl)
    ?.replace("{{branding.privacyUrl}}", branding.privacyUrl)
    ?.replace("{{branding.youtubeUrl}}", branding.youtubeUrl)
    ?.replace("{{branding.socialLinksUrl}}", branding.socialLinksUrl);

  return {
    ...action,
    target,
  };
}

export function applyBrandingOverride(
  config: TenantMobileExperienceConfig,
  brandingOverride: MobileBrandingOverride | null | undefined,
): TenantMobileExperienceConfig {
  if (!brandingOverride) {
    return config;
  }

  const normalizedOverride = Object.fromEntries(
    Object.entries(brandingOverride).filter(([, value]) => value !== undefined && value !== null),
  ) as MobileBrandingOverride;

  const branding = {
    ...config.branding,
    ...normalizedOverride,
  };

  return {
    ...config,
    branding,
    drawerItems: config.drawerItems.map((item) => replaceTemplatedTargets(item, branding)),
    bottomNavigation: config.bottomNavigation.map((item) => replaceTemplatedTargets(item, branding)),
    quickAccess: config.quickAccess.map((item) => replaceTemplatedTargets(item, branding)),
  };
}

export function getTenantMobileExperienceConfig(tenantSlug?: string): TenantMobileExperienceConfig {
  const configFile = readConfigFile();
  const slug = tenantSlug && configFile.tenants[tenantSlug] ? tenantSlug : "demo";
  const merged = mergeTenantConfig(configFile.defaults, configFile.tenants[slug]);

  return {
    ...merged,
    drawerItems: merged.drawerItems.map((item) => replaceTemplatedTargets(item, merged.branding)),
    bottomNavigation: merged.bottomNavigation.map((item) => replaceTemplatedTargets(item, merged.branding)),
    quickAccess: merged.quickAccess.map((item) => replaceTemplatedTargets(item, merged.branding)),
  };
}

export function listConfiguredMobileTenants(): string[] {
  const configFile = readConfigFile();
  return Object.keys(configFile.tenants);
}
