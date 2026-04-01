export type ClientStatus = "trial" | "active" | "suspended" | "revoked";

export interface PlatformClient {
  id: string;
  slug: string;
  displayName: string;
  primaryDomain: string;
  schemaName: string;
  status: ClientStatus;
  plan: string;
  modules: string[];
  monthlyRecurringRevenue: number;
  logoUrl?: string;
  brandColor?: string;
  supportEmail?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PlatformDashboard {
  metrics: {
    totalClients: number;
    activeClients: number;
    trialsConverting: number;
    monthlyRecurringRevenue: number;
    monthlyRecurringRevenueLabel: string;
  };
  clients: PlatformClient[];
}

function formatRevenueLabel(value: number): string {
  if (value >= 100000) {
    return `INR ${(value / 100000).toFixed(1)}L`;
  }

  return `INR ${value.toLocaleString("en-IN")}`;
}

export function buildPlatformDashboard(clients: PlatformClient[]): PlatformDashboard {
  const monthlyRecurringRevenue = clients
    .filter((client) => client.status === "active")
    .reduce((sum, client) => sum + client.monthlyRecurringRevenue, 0);

  return {
    metrics: {
      totalClients: clients.length,
      activeClients: clients.filter((client) => client.status === "active").length,
      trialsConverting: clients.filter((client) => client.status === "trial").length,
      monthlyRecurringRevenue,
      monthlyRecurringRevenueLabel: formatRevenueLabel(monthlyRecurringRevenue),
    },
    clients,
  };
}
