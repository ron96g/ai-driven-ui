import { GraphQLScalarType, Kind } from "graphql";
import { mockTeams } from "../mock-data/teams";
import { mockMembers } from "../mock-data/members";
import { mockApplications } from "../mock-data/applications";
import { mockSubscriptions, mockExposures } from "../mock-data/subscriptions";
import { mockEventSpecs, mockEventSubscriptions, mockEventExposures } from "../mock-data/event-specs";
import { mockApprovals } from "../mock-data/approvals";
import { mockApiSpecs } from "../mock-data/api-specs";
import { mockEnvironments, mockDashboardStats, mockApprovalStats } from "../mock-data/environments";

// Mutable state for mutations (spread originals so we can add/edit/delete)
let approvalsState = [...mockApprovals];
let teamsState = [...mockTeams];
let membersState = [...mockMembers];
let applicationsState = [...mockApplications];
let apiSpecsState = [...mockApiSpecs];
let subscriptionsState = [...mockSubscriptions];
let exposuresState = [...mockExposures];
let eventSpecsState = [...mockEventSpecs];
let eventSubscriptionsState = [...mockEventSubscriptions];
let eventExposuresState = [...mockEventExposures];

let nextId = 1000;
function genId(prefix: string) {
  return `${prefix}-${++nextId}`;
}

function resolveEnvironment(environmentId: string) {
  return mockEnvironments.find((e) => e.id === environmentId) ?? null;
}

function resolveTeam(id: string) {
  const raw = teamsState.find((t) => t.id === id);
  if (!raw) return null;
  return {
    ...raw,
    environment: resolveEnvironment(raw.environmentId),
    members: raw.memberIds.map((mid) => membersState.find((m) => m.id === mid)).filter(Boolean),
    applications: raw.applicationIds.map((aid) => resolveApplication(aid)).filter(Boolean),
    pendingApprovals: raw.pendingApprovalIds.map((aid) => approvalsState.find((a) => a.id === aid)).filter(Boolean),
  };
}

function resolveApplication(id: string) {
  const raw = applicationsState.find((a) => a.id === id);
  if (!raw) return null;
  const team = teamsState.find((t) => t.id === raw.teamId);
  return {
    ...raw,
    environment: resolveEnvironment(raw.environmentId),
    team: team ? { ...team, members: [], applications: [], pendingApprovals: [] } : null,
    subscriptions: raw.subscriptionIds
      .map((sid) => subscriptionsState.find((s) => s.id === sid))
      .filter(Boolean),
    exposures: raw.exposureIds
      .map((eid) => exposuresState.find((e) => e.id === eid))
      .filter(Boolean),
    eventSubscriptions: raw.eventSubscriptionIds
      .map((esid) => eventSubscriptionsState.find((es) => es.id === esid))
      .filter(Boolean),
    eventExposures: raw.eventExposureIds
      .map((eeid) => eventExposuresState.find((ee) => ee.id === eeid))
      .filter(Boolean),
  };
}

export const resolvers = {
  JSON: new GraphQLScalarType({
    name: "JSON",
    description: "Arbitrary JSON value",
    serialize: (value: unknown) => value,
    parseValue: (value: unknown) => value,
    parseLiteral: (ast) => {
      if (ast.kind === Kind.STRING) return JSON.parse(ast.value);
      if (ast.kind === Kind.INT) return parseInt(ast.value, 10);
      if (ast.kind === Kind.FLOAT) return parseFloat(ast.value);
      if (ast.kind === Kind.BOOLEAN) return ast.value;
      if (ast.kind === Kind.NULL) return null;
      return null;
    },
  }),

  Query: {
    environments: () => mockEnvironments,
    teams: (_: unknown, { environmentId }: { environmentId?: string }) => {
      const filtered = environmentId
        ? teamsState.filter((t) => t.environmentId === environmentId)
        : teamsState;
      return filtered.map((t) => resolveTeam(t.id));
    },
    team: (_: unknown, { id }: { id: string }) => resolveTeam(id),
    applications: (_: unknown, { category, environmentId }: { category?: string; environmentId?: string }) => {
      let apps = applicationsState;
      if (environmentId) apps = apps.filter((a) => a.environmentId === environmentId);
      if (category) apps = apps.filter((a) => a.category === category);
      return apps.map((a) => resolveApplication(a.id));
    },
    application: (_: unknown, { id }: { id: string }) => resolveApplication(id),
    approvals: (_: unknown, { status, environmentId }: { status?: string; environmentId?: string }) => {
      let filtered = approvalsState;
      if (environmentId) filtered = filtered.filter((a) => a.environmentId === environmentId);
      if (status) filtered = filtered.filter((a) => a.status === status);
      return filtered.map((a) => ({ ...a, environment: resolveEnvironment(a.environmentId) }));
    },
    approvalStats: (_: unknown, { environmentId }: { environmentId?: string }) => {
      const scoped = environmentId
        ? approvalsState.filter((a) => a.environmentId === environmentId)
        : approvalsState;
      return {
        activeRequests: scoped.filter((a) =>
          ["IN_REVIEW", "PENDING", "URGENT_REVIEW"].includes(a.status)
        ).length,
        avgDecisionTimeHours: mockApprovalStats.avgDecisionTimeHours,
      };
    },
    catalogueSpecs: (_: unknown, { search }: { search?: string }) => {
      let specs = apiSpecsState;
      if (search) {
        const q = search.toLowerCase();
        specs = specs.filter(
          (s) =>
            s.name.toLowerCase().includes(q) ||
            s.description.toLowerCase().includes(q) ||
            s.tags.some((t) => t.toLowerCase().includes(q))
        );
      }
      return specs;
    },
    apiSpec: (_: unknown, { id }: { id: string }) =>
      apiSpecsState.find((s) => s.id === id) ?? null,
    eventSpecs: (_: unknown, { search }: { search?: string }) => {
      let specs = eventSpecsState;
      if (search) {
        const q = search.toLowerCase();
        specs = specs.filter(
          (s) =>
            s.name.toLowerCase().includes(q) ||
            s.description.toLowerCase().includes(q) ||
            s.tags.some((t) => t.toLowerCase().includes(q))
        );
      }
      return specs;
    },
    eventSpec: (_: unknown, { id }: { id: string }) =>
      eventSpecsState.find((s) => s.id === id) ?? null,
    dashboardStats: (_: unknown, { environmentId }: { environmentId?: string }) => {
      const scopedTeams = environmentId
        ? teamsState.filter((t) => t.environmentId === environmentId)
        : teamsState;
      const scopedApps = environmentId
        ? applicationsState.filter((a) => a.environmentId === environmentId)
        : applicationsState;
      return {
        totalSquads: scopedTeams.length,
        totalEngineers: scopedTeams.reduce((sum, t) => sum + t.memberCount, 0),
        orgHealth: mockDashboardStats.orgHealth,
        globalHealth: scopedApps.length > 0
          ? Math.round((scopedApps.filter((a) => a.status === "HEALTHY").length / scopedApps.length) * 100 * 10) / 10
          : 100,
        regions: mockDashboardStats.regions,
        securityAuditStatus: mockDashboardStats.securityAuditStatus,
        lastScanAgo: mockDashboardStats.lastScanAgo,
      };
    },
    environment: (_: unknown, { id }: { id: string }) =>
      mockEnvironments.find((e) => e.id === id) ?? null,
  },

  Mutation: {
    approveRequest: (_: unknown, { id }: { id: string }) => {
      const idx = approvalsState.findIndex((a) => a.id === id);
      if (idx === -1) throw new Error(`Approval ${id} not found`);
      approvalsState[idx] = { ...approvalsState[idx], status: "APPROVED" };
      return { ...approvalsState[idx], environment: resolveEnvironment(approvalsState[idx].environmentId) };
    },
    rejectRequest: (_: unknown, { id }: { id: string }) => {
      const idx = approvalsState.findIndex((a) => a.id === id);
      if (idx === -1) throw new Error(`Approval ${id} not found`);
      approvalsState[idx] = { ...approvalsState[idx], status: "REJECTED" };
      return { ...approvalsState[idx], environment: resolveEnvironment(approvalsState[idx].environmentId) };
    },

    // ── Team mutations ───────────────────────────────────────────────────
    createTeam: (
      _: unknown,
      { input }: { input: { name: string; description: string; environmentId: string } },
    ) => {
      const newTeam = {
        id: genId("team"),
        name: input.name,
        description: input.description,
        environmentId: input.environmentId,
        memberCount: 0,
        activeProjects: 0,
        memberIds: [] as string[],
        applicationIds: [] as string[],
        techStack: [] as string[],
        incidents: 0,
        pendingApprovalIds: [] as string[],
      };
      teamsState.push(newTeam);
      return resolveTeam(newTeam.id);
    },

    updateTeam: (
      _: unknown,
      { id, input }: { id: string; input: { name?: string; description?: string } },
    ) => {
      const idx = teamsState.findIndex((t) => t.id === id);
      if (idx === -1) throw new Error(`Team ${id} not found`);
      teamsState[idx] = { ...teamsState[idx], ...Object.fromEntries(Object.entries(input).filter(([, v]) => v != null)) };
      return resolveTeam(id);
    },

    deleteTeam: (_: unknown, { id }: { id: string }) => {
      const idx = teamsState.findIndex((t) => t.id === id);
      if (idx === -1) throw new Error(`Team ${id} not found`);
      teamsState.splice(idx, 1);
      return true;
    },

    addTeamMember: (
      _: unknown,
      { teamId, input }: { teamId: string; input: { name: string; role: string; accessLevel: string } },
    ) => {
      const team = teamsState.find((t) => t.id === teamId);
      if (!team) throw new Error(`Team ${teamId} not found`);
      const newMember = {
        id: genId("member"),
        name: input.name,
        role: input.role,
        avatarUrl: null,
        accessLevel: input.accessLevel,
      };
      membersState.push(newMember);
      team.memberIds.push(newMember.id);
      team.memberCount += 1;
      return newMember;
    },

    removeTeamMember: (_: unknown, { teamId, memberId }: { teamId: string; memberId: string }) => {
      const team = teamsState.find((t) => t.id === teamId);
      if (!team) throw new Error(`Team ${teamId} not found`);
      team.memberIds = team.memberIds.filter((mid) => mid !== memberId);
      team.memberCount = Math.max(0, team.memberCount - 1);
      return true;
    },

    // ── Application mutations ─────────────────────────────────────────────
    createApplication: (
      _: unknown,
      { input }: { input: { name: string; description: string; category: string; teamId: string; environmentId: string } },
    ) => {
      const newApp = {
        id: genId("app"),
        name: input.name,
        description: input.description,
        status: "HEALTHY" as const,
        category: input.category,
        environmentId: input.environmentId,
        teamId: input.teamId,
        clientId: `cli-${input.name.toLowerCase().replace(/\s+/g, "-")}-prod`,
        clientSecret: `sk_live_${input.name.toLowerCase().replace(/\s+/g, "_")}_xxxxxxxxxxxx`,
        tokenUrl: "https://auth.devluminary.io/oauth/token",
        gatewayUrl: `https://api.devluminary.io/${input.name.toLowerCase().replace(/\s+/g, "-")}`,
        techSpecs: {
          language: "N/A",
          infrastructure: "N/A",
          database: "N/A",
          repository: "N/A",
        },
        subscriptionIds: [] as string[],
        exposureIds: [] as string[],
        eventSubscriptionIds: [] as string[],
        eventExposureIds: [] as string[],
        features: [] as typeof applicationsState[number]["features"],
      };
      applicationsState.push(newApp as typeof applicationsState[number]);
      // Also attach to parent team
      const team = teamsState.find((t) => t.id === input.teamId);
      if (team) team.applicationIds.push(newApp.id);
      return resolveApplication(newApp.id);
    },

    updateApplication: (
      _: unknown,
      { id, input }: { id: string; input: { name?: string; description?: string; category?: string; status?: string } },
    ) => {
      const idx = applicationsState.findIndex((a) => a.id === id);
      if (idx === -1) throw new Error(`Application ${id} not found`);
      applicationsState[idx] = { ...applicationsState[idx], ...Object.fromEntries(Object.entries(input).filter(([, v]) => v != null)) };
      return resolveApplication(id);
    },

    deleteApplication: (_: unknown, { id }: { id: string }) => {
      const idx = applicationsState.findIndex((a) => a.id === id);
      if (idx === -1) throw new Error(`Application ${id} not found`);
      const app = applicationsState[idx];
      applicationsState.splice(idx, 1);
      // Remove from parent team
      const team = teamsState.find((t) => t.id === app.teamId);
      if (team) team.applicationIds = team.applicationIds.filter((aid) => aid !== id);
      return true;
    },

    // ── API Spec mutations ────────────────────────────────────────────────
    createApiSpec: (
      _: unknown,
      { input }: { input: { name: string; description: string; version: string; maintainedBy: string; tags?: string[] } },
    ) => {
      const newSpec = {
        id: genId("spec"),
        name: input.name,
        description: input.description,
        version: input.version,
        status: "BETA" as const,
        maintainedBy: input.maintainedBy,
        tags: input.tags ?? [],
        updatedAt: new Date().toISOString(),
        featured: false,
        endpoints: [],
      };
      apiSpecsState.push(newSpec);
      return newSpec;
    },
  },

  // ── Field resolvers ─────────────────────────────────────────────────────
  Team: {
    environment: (parent: { environmentId: string }) =>
      resolveEnvironment(parent.environmentId),
  },

  Application: {
    environment: (parent: { environmentId: string }) =>
      resolveEnvironment(parent.environmentId),
  },

  Approval: {
    environment: (parent: { environmentId: string }) =>
      resolveEnvironment(parent.environmentId),
  },

  ApiSubscription: {
    apiSpec: (parent: { apiSpecId: string }) =>
      apiSpecsState.find((s) => s.id === parent.apiSpecId) ?? null,
    application: (parent: { applicationId: string }) =>
      resolveApplication(parent.applicationId),
  },

  Exposure: {
    apiSpec: (parent: { apiSpecId: string }) =>
      apiSpecsState.find((s) => s.id === parent.apiSpecId) ?? null,
    application: (parent: { applicationId: string }) =>
      resolveApplication(parent.applicationId),
  },

  ApiSpec: {
    exposures: (parent: { id: string }) =>
      exposuresState.filter((e) => e.apiSpecId === parent.id),
  },

  EventSubscription: {
    eventSpec: (parent: { eventSpecId: string }) =>
      eventSpecsState.find((s) => s.id === parent.eventSpecId) ?? null,
    application: (parent: { applicationId: string }) =>
      resolveApplication(parent.applicationId),
  },

  EventExposure: {
    eventSpec: (parent: { eventSpecId: string }) =>
      eventSpecsState.find((s) => s.id === parent.eventSpecId) ?? null,
    application: (parent: { applicationId: string }) =>
      resolveApplication(parent.applicationId),
  },

  EventSpec: {
    exposures: (parent: { id: string }) =>
      eventExposuresState.filter((e) => e.eventSpecId === parent.id),
  },
};
