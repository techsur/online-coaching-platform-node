export const routeTable = {
  "/identity": "identity-service:8081",
  "/accounts": "account-service:8082",
  "/tenants": "tenant-management-service:8083",
  "/catalog": "course-catalog-service:8084",
  "/content": "learning-content-service:8085",
  "/live-classes": "live-class-service:8086",
  "/enrollments": "enrollment-service:8087",
  "/billing": "billing-service:8088",
  "/notifications": "notification-service:8089",
  "/tenant-access": "tenant-access-service:8090",
  "/reporting": "reporting-analytics-service:8091",
  "/search": "search-indexing-service:8092"
} as const;
