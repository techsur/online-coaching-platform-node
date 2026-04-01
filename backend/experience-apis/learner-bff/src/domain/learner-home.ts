export function buildLearnerHome(tenantSlug: string) {
  return {
    service: "learner-bff",
    tenantSlug,
    page: {
      hero: {
        heading: "Exam-ready learning portal",
        cta: "Join live class",
      },
      featuredModules: ["courses", "live_classes", "pdf_library", "test_series"],
      upcomingLiveClasses: [
        { title: "Current Affairs Live", startsAt: "2026-03-31T19:00:00+05:30" },
        { title: "Maths Doubt Clinic", startsAt: "2026-04-01T20:30:00+05:30" }
      ]
    }
  };
}
