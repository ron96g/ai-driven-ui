export const mockTeams = [
  // ── Production ──────────────────────────────────────────────────────
  {
    id: "team-1",
    name: "Core Platform",
    description:
      "Shared services, authentication, and core API gateway infrastructure.",
    environmentId: "env-prod",
    memberCount: 12,
    activeProjects: 3,
    memberIds: ["member-1", "member-2", "member-3", "member-4"],
    applicationIds: ["app-2"],
    techStack: ["Go", "Kubernetes", "PostgreSQL", "gRPC"],
    incidents: 0,
    pendingApprovalIds: ["approval-3"],
  },
  {
    id: "team-2",
    name: "Merchant Exp",
    description:
      "Merchant-facing APIs, payment flows, and checkout experience optimisation.",
    environmentId: "env-prod",
    memberCount: 9,
    activeProjects: 5,
    memberIds: ["member-5", "member-6"],
    applicationIds: ["app-4"],
    techStack: ["Python", "React", "Kafka", "BigQuery"],
    incidents: 1,
    pendingApprovalIds: ["approval-2"],
  },
  {
    id: "team-3",
    name: "Cloud Infra",
    description:
      "Global cloud infrastructure, networking, autoscaling, and platform reliability.",
    environmentId: "env-prod",
    memberCount: 7,
    activeProjects: 4,
    memberIds: ["member-6", "member-7"],
    applicationIds: ["app-1", "app-5", "app-6"],
    techStack: ["Terraform", "Go", "GKE", "CockroachDB"],
    incidents: 0,
    pendingApprovalIds: ["approval-4"],
  },
  {
    id: "team-4",
    name: "Mobile Core",
    description:
      "Native iOS/Android SDKs, push notification infrastructure, and offline-first data sync.",
    environmentId: "env-prod",
    memberCount: 6,
    activeProjects: 2,
    memberIds: ["member-7", "member-8"],
    applicationIds: ["app-3"],
    techStack: ["Swift", "Kotlin", "Node.js", "Redis"],
    incidents: 3,
    pendingApprovalIds: ["approval-1", "approval-5"],
  },

  // ── Staging ─────────────────────────────────────────────────────────
  {
    id: "team-5",
    name: "Core Platform",
    description:
      "Shared services, authentication, and core API gateway infrastructure.",
    environmentId: "env-staging",
    memberCount: 8,
    activeProjects: 2,
    memberIds: ["member-1", "member-2"],
    applicationIds: ["app-7"],
    techStack: ["Go", "Kubernetes", "PostgreSQL", "gRPC"],
    incidents: 0,
    pendingApprovalIds: ["approval-6"],
  },
  {
    id: "team-6",
    name: "Merchant Exp",
    description:
      "Merchant-facing APIs, payment flows, and checkout experience optimisation.",
    environmentId: "env-staging",
    memberCount: 5,
    activeProjects: 3,
    memberIds: ["member-5"],
    applicationIds: ["app-8"],
    techStack: ["Python", "React", "Kafka", "BigQuery"],
    incidents: 2,
    pendingApprovalIds: [],
  },

  // ── Development ─────────────────────────────────────────────────────
  {
    id: "team-7",
    name: "Core Platform",
    description:
      "Shared services, authentication, and core API gateway infrastructure.",
    environmentId: "env-dev",
    memberCount: 4,
    activeProjects: 1,
    memberIds: ["member-1"],
    applicationIds: ["app-9", "app-10"],
    techStack: ["Go", "Kubernetes", "PostgreSQL"],
    incidents: 5,
    pendingApprovalIds: ["approval-7"],
  },
];
