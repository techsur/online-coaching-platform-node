# Mobile App Direction

The architecture diagram includes a React Native mobile app backed by `mobile-bff` on port `8094`.

Based on the screenshots you shared, the mobile app should start with these learner-facing patterns:

- left drawer with profile, purchases, settings, chat, rating, referrals, terms, and logout
- top app bar with brand, search, and notification entry points
- goal selector such as `NEET/JEE`, `UPSC`, `SSC`, or `Banking`
- promotional batch carousel with pricing and enroll CTA
- quick-access grid for all courses, live classes, recorded classes, test series, daily quiz, notes, downloads, store, doubts, social links, and YouTube
- bottom navigation for home, tests, courses, notes, and notices

Recommended React Native modules:

- learner login and enrollments
- live class join flow plus replay access
- recorded content playback with offline downloads
- push notifications for announcements, class reminders, and new uploads
- tenant branding pulled from the same white-label configuration service
- goal-specific home personalization and quick links per institute

The current web learner app has been adjusted to reflect this mobile-first coaching product pattern so the eventual React Native app can reuse the same information architecture and APIs.
