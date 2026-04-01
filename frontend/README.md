# Frontend Boundary

This folder contains browser-based web experiences only.

- `learner-web`: learner-facing white-label portal
- `platform-admin-web`: platform owner's SaaS control plane
- `institute-admin-web`: per-client institute admin panel

The `platform-admin-web` app now owns tenant subscription governance for course visibility, while `institute-admin-web` only exposes the course goals, course types, and course limits allowed by super admin. See [docs/tenant-course-subscription-governance.md](C:/Codes/Codex/online-coaching-platform/docs/tenant-course-subscription-governance.md).

## Local startup

Use [run-frontend.ps1](C:/Codes/Codex/online-coaching-platform/scripts/windows/local-dev/run-frontend.ps1) from the scripts folder to start all web frontends in separate PowerShell windows.

Default ports:

- learner web: `3000`
- platform admin web: `3001`
- institute admin web: `3002`

Frontend code should not directly own database access or tenant provisioning logic.
