# Backend Boundary

This folder separates public edge routing, channel-specific aggregation, and tenant-aware domain behavior.

## Folder ownership

- `edge/`: shared public API entry routing
- `experience-apis/`: learner, mobile, platform-admin, and institute-admin BFF layers
- `domain-services/`: tenant-aware business capabilities and data orchestration

## Internal service pattern

Each backend unit follows the same structure:

- `src/app`: runtime bootstrap and local adapters
- `src/routes`: HTTP route handling
- `src/domain`: service-specific business shapes and policies
- `src/repositories`: in-memory or storage adapters when needed

## Local startup order

Use [run-backend.ps1](C:/Codes/Codex/online-coaching-platform/scripts/windows/local-dev/run-backend.ps1) from the scripts folder.

1. Core domain services start first.
2. Optional extended domain services start next when `-Profile Full` is used.
3. `api-gateway` starts after the domain layer.
4. Experience APIs start last so learner and admin channels come up on top of the gateway.

Keep business rules inside domain services, not inside the experience API layer.
