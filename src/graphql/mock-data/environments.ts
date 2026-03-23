export const mockEnvironments = [
  {
    id: "env-prod",
    name: "Production",
    color: "#16a34a",
    status: "ONLINE",
  },
  {
    id: "env-staging",
    name: "Staging",
    color: "#eab308",
    status: "ONLINE",
  },
  {
    id: "env-dev",
    name: "Development",
    color: "#3b82f6",
    status: "ONLINE",
  },
];

export const mockDashboardStats = {
  totalSquads: 24,
  totalEngineers: 142,
  orgHealth: 98.2,
  globalHealth: 98.2,
  regions: 5,
  securityAuditStatus: "Passed",
  lastScanAgo: "2h ago",
};

export const mockApprovalStats = {
  activeRequests: 8,
  avgDecisionTimeHours: 4.2,
};
