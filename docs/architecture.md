# Architecture Overview

## Production runtime diagram

```mermaid
flowchart TB
    subgraph Domains["Tenant entry domains"]
        D1["client.lms.com"]
        D2["client.com"]
        D3["*.lms.com"]
    end

    subgraph Edge["Traffic edge"]
        CDN["Cloudflare or CloudFront\nCDN and SSL termination"]
        LB["Nginx or ALB or HAProxy\nLoad balancer and ingress"]
    end

    subgraph Channels["Presentation channels"]
        LW["Learner Web\nfrontend/learner-web\n:3000"]
        PAW["Platform Admin Web\nfrontend/platform-admin-web\n:3001"]
        IAW["Institute Admin Web\nfrontend/institute-admin-web\n:3002"]
        MA["Learner Mobile App\nmobile/learner-app"]
    end

    subgraph Experience["Experience API layer"]
        LBFF["Learner BFF\n:8093"]
        MBFF["Mobile BFF\n:8094"]
        PABFF["Platform Admin BFF\n:8095"]
        IABFF["Institute Admin BFF\n:8096"]
    end

    subgraph SharedEdge["Shared backend edge"]
        G["API Gateway\n:9090"]
    end

    subgraph DomainServices["Tenant-aware domain services"]
        ID["Identity\n:8081"]
        ACCT["Account\n:8082"]
        TM["Tenant Management\n:8083"]
        CC["Course Catalog\n:8084"]
        LC["Learning Content\n:8085"]
        LIVE["Live Class\n:8086"]
        ENR["Enrollment\n:8087"]
        BILL["Billing\n:8088"]
        NOTIFY["Notification\n:8089"]
        ACCESS["Tenant Access\n:8090"]
        REPORT["Reporting Analytics\n:8091"]
        SEARCH["Search Indexing\n:8092"]
    end

    subgraph DataPlane["Data and platform dependencies"]
        PG["PostgreSQL\n:5432\nplatform schema + tenant_* schemas"]
        REDIS["Redis\n:6379"]
        KAFKA["Kafka\n:9092"]
        OPENSEARCH["OpenSearch\n:9200"]
        LIBS["platform-libraries\nnode-http-runtime\nplatform-contracts\ntenant-runtime"]
        SCRIPTS["scripts/windows\nlocal-dev + workspace tooling"]
    end

    D1 --> CDN
    D2 --> CDN
    D3 --> CDN
    CDN --> LB

    LB --> LW
    LB --> PAW
    LB --> IAW
    MA --> MBFF

    LW --> LBFF
    PAW --> PABFF
    IAW --> IABFF

    LBFF --> G
    MBFF --> G
    PABFF --> G
    IABFF --> G

    G --> ID
    G --> ACCT
    G --> TM
    G --> CC
    G --> LC
    G --> LIVE
    G --> ENR
    G --> BILL
    G --> NOTIFY
    G --> ACCESS
    G --> REPORT
    G --> SEARCH

    ID --> PG
    ACCT --> PG
    TM --> PG
    CC --> PG
    LC --> PG
    LIVE --> PG
    ENR --> PG
    BILL --> PG
    REPORT --> PG
    ACCESS --> PG

    G --> REDIS
    G --> KAFKA
    SEARCH --> OPENSEARCH

    LBFF -. uses .-> LIBS
    MBFF -. uses .-> LIBS
    PABFF -. uses .-> LIBS
    IABFF -. uses .-> LIBS
    G -. uses .-> LIBS
    TM -. uses .-> LIBS
    ACCESS -. uses .-> LIBS
    SCRIPTS -. boots local dev .-> LW
    SCRIPTS -. boots local dev .-> G
    SCRIPTS -. boots local infra .-> PG
```

## Local Windows startup sequence

```mermaid
flowchart TD
    A["scripts/windows/local-dev/start-local-platform.ps1"] --> B["scripts/windows/local-dev/bootstrap-db.ps1\nstart Postgres, Redis, Kafka, OpenSearch"]
    B --> C["scripts/windows/local-dev/bootstrap-db-schemas.ps1\napply bootstrap.sql"]
    C --> D["scripts/windows/local-dev/run-backend.ps1\nstart backend in dependency order"]
    D --> E["Core profile\nidentity, account, tenant-management, course-catalog, learning-content, live-class, tenant-access"]
    D --> F["Full profile additions\nenrollment, billing, notification, reporting-analytics, search-indexing"]
    E --> G["api-gateway :9090"]
    F --> G
    G --> H["learner-bff :8093\nmobile-bff :8094\nplatform-admin-bff :8095\ninstitute-admin-bff :8096"]
    H --> I["scripts/windows/local-dev/run-frontend.ps1\nlearner-web :3000\nplatform-admin-web :3001\ninstitute-admin-web :3002"]
```

## Service ownership by folder

| Layer | Folder | Responsibility |
| --- | --- | --- |
| Browser channels | `frontend/` | Learner, platform admin, and institute admin web apps |
| Mobile channel | `mobile/` | Future learner mobile app implementation |
| Public edge | `backend/edge/` | Shared gateway entrypoint |
| Experience APIs | `backend/experience-apis/` | Channel-shaped BFF aggregation |
| Domain services | `backend/domain-services/` | Tenant-aware business capability boundaries |
| Shared runtime code | `platform-libraries/` | Reusable runtime helpers and contracts |
| Developer tooling | `scripts/windows/` | Local Windows startup, workspace build, and test orchestration |
| Data plane | `database/` | SQL bootstrap and tenant schema strategy |
| Infra and deploy | `infra/`, `deploy/`, `config/` | Ingress, Docker, VM, Kubernetes, and environment configuration |

## Request flow

1. A learner or client admin hits either a white-label subdomain or a mapped custom domain.
2. CDN and SSL terminate at Cloudflare or CloudFront.
3. Nginx, ALB, or HAProxy forwards traffic based on host and path.
4. The experience API resolves the tenant from host headers and attaches tenant context.
5. API Gateway routes the request to the correct domain service.
6. Services use shared platform metadata plus the tenant schema selected for that client.

## Why schema per client

- isolates client data without running one database per customer
- allows platform-wide reporting from shared metadata
- simplifies tenant suspension and audit workflows
- keeps a future path open for premium dedicated databases if a client outgrows shared infra

## Core SaaS controls

- platform admin can onboard clients, assign plans and services, configure brand kit, and revoke access
- institute admins can upload study materials, manage videos, schedule live classes, and configure domain and branding
- tenant-access service blocks suspended or revoked tenants across learner, admin, and API surfaces
