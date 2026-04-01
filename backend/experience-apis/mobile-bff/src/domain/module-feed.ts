import {
  fetchAnnouncements,
  fetchCourses,
  fetchLiveClasses,
  fetchMaterials,
  fetchTenantMobileBranding,
} from "../app/backend-clients";
import { applyBrandingOverride, getTenantMobileExperienceConfig } from "./white-label-config";

export interface MobileModuleFeedItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  iconKey: string;
  colorHex?: string;
  badgeLabel?: string;
  actionLabel?: string;
  actionType?: string;
  target?: string;
  tapMessage?: string;
}

export interface MobileModuleFeed {
  moduleId: string;
  title: string;
  subtitle: string;
  emptyState: string;
  items: MobileModuleFeedItem[];
}

function byGoal<T extends { goal?: string }>(items: T[], goal: string | null): T[] {
  if (!goal) {
    return items;
  }

  const matches = items.filter((item) => !item.goal || item.goal === goal);
  return matches.length > 0 ? matches : items;
}

function runtimeActionTarget(target: string): { actionType: string; target: string } {
  return {
    actionType: "external_url",
    target,
  };
}

function courseMetaLine(course: { educator: string; courseType: string; timetableText: string }): string {
  const base = `${course.educator} • ${course.courseType.replace("_", " ")}`;
  return course.timetableText ? `${base} • ${course.timetableText}` : base;
}

function courseDescription(course: { description: string; summary: string }): string {
  return course.description || course.summary;
}

export async function buildModuleFeed(
  tenantSlug: string,
  moduleId: string,
  goal: string | null,
): Promise<MobileModuleFeed> {
  const tenantConfig = applyBrandingOverride(
    getTenantMobileExperienceConfig(tenantSlug),
    await fetchTenantMobileBranding(tenantSlug),
  );

  const [announcements, courses, liveClasses, materials] = await Promise.all([
    fetchAnnouncements(tenantSlug),
    fetchCourses(tenantSlug),
    fetchLiveClasses(tenantSlug),
    fetchMaterials(tenantSlug),
  ]);

  const notificationItems = (announcements ?? []).filter((item) => item.kind === "notification");
  const noticeItems = (announcements ?? []).filter((item) => item.kind === "notice");
  const filteredCourses = byGoal(courses ?? [], goal);
  const filteredLiveClasses = liveClasses ?? [];
  const filteredMaterials = materials ?? [];

  switch (moduleId) {
    case "all-courses":
      return {
        moduleId,
        title: "All Courses",
        subtitle: "Backend-backed course catalog for the learner app.",
        emptyState: "No courses are configured for this tenant yet.",
        items: filteredCourses.map((course) => ({
          id: course.id,
          title: course.title,
          subtitle: courseMetaLine(course),
          description: courseDescription(course),
          iconKey: "menu_book",
          colorHex: "#2196F3",
          badgeLabel: course.badge ?? course.priceLabel,
          actionLabel: "Open Course",
          ...runtimeActionTarget(course.landingUrl),
        })),
      };
    case "my-courses":
    case "purchases":
      return {
        moduleId,
        title: moduleId === "purchases" ? "Purchases" : "My Courses",
        subtitle: "Courses currently marked as enrolled for this learner profile.",
        emptyState: "No enrolled courses are available yet.",
        items: filteredCourses
          .filter((course) => course.isEnrolled)
          .map((course) => ({
            id: course.id,
            title: course.title,
            subtitle: `${course.educator} • ${course.priceLabel}`,
            description: courseDescription(course),
            iconKey: "shopping_bag",
            colorHex: "#0EA5E9",
            badgeLabel: "Enrolled",
            actionLabel: "Continue",
            ...runtimeActionTarget(course.landingUrl),
          })),
      };
    case "recorded-classes":
      return {
        moduleId,
        title: "Recorded Classes",
        subtitle: "Recorded and hybrid programs available for this goal.",
        emptyState: "No recorded classes are configured right now.",
        items: filteredCourses
          .filter((course) => course.courseType === "recorded" || course.courseType === "hybrid")
          .map((course) => ({
            id: course.id,
            title: course.title,
            subtitle: courseMetaLine(course),
            description: courseDescription(course),
            iconKey: "ondemand_video",
            colorHex: "#C0CA33",
            badgeLabel: course.courseType === "hybrid" ? "Hybrid" : "Recorded",
            actionLabel: "Watch Course",
            ...runtimeActionTarget(course.landingUrl),
          })),
      };
    case "free-classes":
      return {
        moduleId,
        title: "Free Classes",
        subtitle: "Open classes and free batches from the course catalog.",
        emptyState: "No free classes are configured for this tenant.",
        items: filteredCourses
          .filter((course) => course.isFree || course.priceLabel.toLowerCase() === "free")
          .map((course) => ({
            id: course.id,
            title: course.title,
            subtitle: courseMetaLine(course),
            description: courseDescription(course),
            iconKey: "videocam",
            colorHex: "#EC407A",
            badgeLabel: "Free",
            actionLabel: "Join Free",
            ...runtimeActionTarget(course.landingUrl),
          })),
      };
    case "store":
      return {
        moduleId,
        title: "Store",
        subtitle: "Courses that can be sold or upsold to the learner.",
        emptyState: "No paid offerings are available in the store yet.",
        items: filteredCourses
          .filter((course) => !course.isFree)
          .map((course) => ({
            id: course.id,
            title: course.title,
            subtitle: `${course.educator} • ${course.priceLabel}`,
            description: courseDescription(course),
            iconKey: "store",
            colorHex: "#C0CA33",
            badgeLabel: course.badge ?? "Store",
            actionLabel: course.isEnrolled ? "Open" : "View Offer",
            ...runtimeActionTarget(course.landingUrl),
          })),
      };
    case "test-series":
    case "daily-quiz":
    case "my-tests":
      return {
        moduleId,
        title: moduleId === "daily-quiz" ? "Daily Quiz" : (moduleId === "my-tests" ? "My Tests" : "Test Series"),
        subtitle: "Backend-fed test and quiz offerings from the course catalog.",
        emptyState: "No test series are configured for this tenant yet.",
        items: filteredCourses
          .filter((course) => course.courseType === "test_series")
          .map((course) => ({
            id: course.id,
            title: course.title,
            subtitle: `${course.educator} • ${course.priceLabel}`,
            description: moduleId === "daily-quiz"
              ? `Open today's practice flow for ${course.title}.`
              : courseDescription(course),
            iconKey: moduleId === "daily-quiz" ? "quiz" : "assignment",
            colorHex: moduleId === "daily-quiz" ? "#5C6BC0" : "#43A047",
            badgeLabel: moduleId === "daily-quiz" ? "Quiz" : "Tests",
            actionLabel: moduleId === "daily-quiz" ? "Start Quiz" : "Open Tests",
            ...runtimeActionTarget(course.landingUrl),
          })),
      };
    case "live-classes":
      return {
        moduleId,
        title: "Live Classes",
        subtitle: "Upcoming live sessions from the live-class service.",
        emptyState: "No live sessions are scheduled right now.",
        items: filteredLiveClasses.map((item) => ({
          id: item.id,
          title: item.title,
          subtitle: `${item.faculty} • ${item.provider}`,
          description: `Starts at ${item.startsAt}`,
          iconKey: "live_tv",
          colorHex: "#8E24AA",
          badgeLabel: "Live",
          actionLabel: "Join",
          ...runtimeActionTarget(item.joinUrl),
        })),
      };
    case "notes":
      return {
        moduleId,
        title: "Notes",
        subtitle: "Study materials and notes from the content service.",
        emptyState: "No notes are available yet.",
        items: filteredMaterials.map((item) => ({
          id: item.id,
          title: item.title,
          subtitle: `${item.courseName} • ${item.materialType.toUpperCase()}`,
          description: `${item.visibility} access material`,
          iconKey: item.materialType === "video" ? "ondemand_video" : "description",
          colorHex: "#FB8C00",
          badgeLabel: item.isDownloadable ? "Downloadable" : "Online",
          actionLabel: item.isDownloadable ? "Open Note" : "Open Material",
          ...runtimeActionTarget(item.assetUrl),
        })),
      };
    case "downloads":
      return {
        moduleId,
        title: "Downloads",
        subtitle: "Downloadable study resources from the content service.",
        emptyState: "No downloadable resources are available yet.",
        items: filteredMaterials
          .filter((item) => item.isDownloadable)
          .map((item) => ({
            id: item.id,
            title: item.title,
            subtitle: `${item.courseName} • ${item.materialType.toUpperCase()}`,
            description: "Tap to open the downloadable resource.",
            iconKey: "download",
            colorHex: "#E53935",
            badgeLabel: "Download",
            actionLabel: "Open Download",
            ...runtimeActionTarget(item.assetUrl),
          })),
      };
    case "notice":
      return {
        moduleId,
        title: "Notice Board",
        subtitle: "Operational notices and learner-facing notifications.",
        emptyState: "No notices or notifications are available right now.",
        items: [
          ...noticeItems.map((item) => ({
            id: item.id,
            title: item.title,
            subtitle: "Notice",
            description: item.message,
            iconKey: "campaign",
            colorHex: "#5C6BC0",
            badgeLabel: item.createdAt,
          })),
          ...notificationItems.map((item) => ({
            id: item.id,
            title: item.title,
            subtitle: "Notification",
            description: item.message,
            iconKey: "notifications",
            colorHex: "#0EA5E9",
            badgeLabel: item.createdAt,
          })),
        ],
      };
    case "settings":
      return {
        moduleId,
        title: "Settings & Profile",
        subtitle: "Learner profile and tenant support details.",
        emptyState: "Profile details are not available yet.",
        items: [
          {
            id: "profile",
            title: tenantConfig.user.name,
            subtitle: tenantConfig.user.email,
            description: `Current tenant: ${tenantConfig.branding.appName}`,
            iconKey: "person",
            colorHex: "#0EA5E9",
            badgeLabel: "Profile",
          },
          {
            id: "support-email",
            title: "Support Email",
            subtitle: tenantConfig.branding.supportEmail,
            description: "Tap to draft an email to the tenant support desk.",
            iconKey: "mail",
            colorHex: "#43A047",
            actionLabel: "Email Support",
            ...runtimeActionTarget(`mailto:${tenantConfig.branding.supportEmail}`),
          },
          {
            id: "privacy",
            title: "Privacy Policy",
            subtitle: tenantConfig.branding.privacyUrl,
            description: "Tenant-specific privacy policy link.",
            iconKey: "privacy_tip",
            colorHex: "#5C6BC0",
            actionLabel: "Open Privacy",
            ...runtimeActionTarget(tenantConfig.branding.privacyUrl),
          },
        ],
      };
    case "chat":
    case "ask-doubts":
      return {
        moduleId,
        title: moduleId === "chat" ? "Chat & Support" : "Ask Doubts",
        subtitle: "Support actions available in the current mobile slice.",
        emptyState: "No support channels are configured.",
        items: [
          {
            id: "support-email",
            title: "Email Support",
            subtitle: tenantConfig.branding.supportEmail,
            description: "Use tenant support email for doubts and escalation.",
            iconKey: "mail",
            colorHex: "#009688",
            actionLabel: "Compose Email",
            ...runtimeActionTarget(`mailto:${tenantConfig.branding.supportEmail}`),
          },
          {
            id: "youtube",
            title: "YouTube Community",
            subtitle: tenantConfig.branding.youtubeUrl,
            description: "Open the tenant YouTube channel for public sessions and updates.",
            iconKey: "video_collection",
            colorHex: "#E53935",
            actionLabel: "Open YouTube",
            ...runtimeActionTarget(tenantConfig.branding.youtubeUrl),
          },
          {
            id: "social-links",
            title: "Social Links",
            subtitle: tenantConfig.branding.socialLinksUrl,
            description: "Open social links and public support handles.",
            iconKey: "link",
            colorHex: "#FDD835",
            actionLabel: "Open Links",
            ...runtimeActionTarget(tenantConfig.branding.socialLinksUrl),
          },
        ],
      };
    case "rate":
      return {
        moduleId,
        title: "Feedback",
        subtitle: "Feedback options available in the current runtime.",
        emptyState: "No feedback options are configured.",
        items: [
          {
            id: "share-feedback",
            title: "Share feedback",
            subtitle: tenantConfig.branding.supportEmail,
            description: "Use support email to send app feedback until store review deep-links are added.",
            iconKey: "star",
            colorHex: "#F59E0B",
            actionLabel: "Email Feedback",
            ...runtimeActionTarget(`mailto:${tenantConfig.branding.supportEmail}`),
          },
        ],
      };
    default:
      return {
        moduleId,
        title: tenantConfig.branding.appName,
        subtitle: "This module is configured but does not have a specialized screen yet.",
        emptyState: "No data available for this module.",
        items: tenantConfig.quickAccess.map((item) => ({
          id: item.id,
          title: item.title,
          subtitle: item.actionType,
          description: item.tapMessage ?? "Configured via mobile white-label defaults.",
          iconKey: item.iconKey,
          colorHex: item.colorHex,
          actionLabel: item.target ? "Open" : undefined,
          actionType: item.target ? item.actionType : undefined,
          target: item.target ?? undefined,
        })),
      };
  }
}
