import { gql } from "graphql-tag";

export const typeDefs = gql`
  scalar JSON

  enum EnvironmentStatus {
    ONLINE
    DEGRADED
    OFFLINE
  }

  type Environment {
    id: ID!
    name: String!
    color: String!
    status: EnvironmentStatus!
  }

  type Team {
    id: ID!
    name: String!
    description: String!
    environmentId: ID!
    environment: Environment!
    memberCount: Int!
    activeProjects: Int!
    members: [TeamMember!]!
    applications: [Application!]!
    techStack: [String!]!
    incidents: Int!
    pendingApprovals: [Approval!]!
  }

  type TeamMember {
    id: ID!
    name: String!
    role: String!
    avatarUrl: String
    accessLevel: AccessLevel!
  }

  enum AccessLevel {
    ADMIN
    MEMBER
    ON_CALL
  }

  type Application {
    id: ID!
    name: String!
    description: String!
    status: AppStatus!
    category: String!
    environmentId: ID!
    environment: Environment!
    clientId: String!
    clientSecret: String!
    tokenUrl: String!
    gatewayUrl: String!
    techSpecs: TechSpecs!
    team: Team!
    subscriptions: [ApiSubscription!]!
    exposures: [Exposure!]!
    eventSubscriptions: [EventSubscription!]!
    eventExposures: [EventExposure!]!
    features: [Feature!]!
  }

  enum AppStatus {
    HEALTHY
    WARNING
    DOWN
  }

  type TechSpecs {
    language: String!
    infrastructure: String!
    database: String!
    repository: String!
  }

  type ApiSubscription {
    id: ID!
    apiSpec: ApiSpec!
    application: Application!
    basePath: String!
    url: String!
    status: SubscriptionStatus!
    approvedAt: String
    features: [Feature!]!
  }

  enum SubscriptionStatus {
    ACTIVE
    PENDING
    REVOKED
  }

  enum FeatureType {
    EXTERNAL_AUTH
    BASIC_AUTH
    RATE_LIMITING
    MTLS
    CACHING
    CORS
    IP_WHITELISTING
    RETRY_POLICY
    CIRCUIT_BREAKER
    REQUEST_LOGGING
  }

  type Feature {
    type: FeatureType!
    enabled: Boolean!
    config: JSON
    description: String
  }

  type Exposure {
    id: ID!
    application: Application!
    apiSpec: ApiSpec!
    basePath: String!
    version: String!
    features: [Feature!]!
  }

  type Approval {
    id: ID!
    requesterTeam: String!
    requesterName: String!
    targetResource: String!
    targetResourceIcon: String!
    type: ApprovalType!
    status: ApprovalStatus!
    category: String!
    strategy: ApprovalStrategy!
    environmentId: ID!
    environment: Environment!
    createdAt: String!
  }

  enum ApprovalType {
    SUBSCRIPTION
  }

  enum ApprovalStrategy {
    AUTO
    SIMPLE
    FOUR_EYES
  }

  enum ApprovalStatus {
    IN_REVIEW
    PENDING
    URGENT_REVIEW
    APPROVED
    REJECTED
  }

  type ApiSpec {
    id: ID!
    name: String!
    description: String!
    version: String!
    status: SpecStatus!
    maintainedBy: String!
    tags: [String!]!
    updatedAt: String!
    featured: Boolean!
    endpoints: [Endpoint!]!
    exposures: [Exposure!]!
  }

  enum SpecStatus {
    STABLE
    BETA
    DEPRECATED
  }

  type Endpoint {
    id: ID!
    method: HttpMethod!
    path: String!
    summary: String!
    description: String!
    authentication: String!
    parameters: [Parameter!]!
    requestBody: String
    responses: [ApiResponse!]!
  }

  enum HttpMethod {
    GET
    POST
    PUT
    PATCH
    DELETE
  }

  type Parameter {
    name: String!
    type: String!
    required: Boolean!
    description: String!
  }

  type ApiResponse {
    statusCode: Int!
    label: String!
    description: String!
    body: String
  }

  # ── Event Types ──────────────────────────────────────────────────────

  type EventSpec {
    id: ID!
    name: String!
    description: String!
    version: String!
    status: SpecStatus!
    maintainedBy: String!
    tags: [String!]!
    updatedAt: String!
    featured: Boolean!
    eventTypes: [EventType!]!
    exposures: [EventExposure!]!
  }

  type EventType {
    id: ID!
    eventName: String!
    summary: String!
    description: String!
    payloadSchema: String
  }

  enum EventDeliveryMethod {
    SSE
    CALLBACK
  }

  type EventSubscription {
    id: ID!
    eventSpec: EventSpec!
    application: Application!
    eventType: String!
    deliveryMethod: EventDeliveryMethod!
    url: String!
    status: SubscriptionStatus!
    approvedAt: String
    features: [Feature!]!
  }

  type EventExposure {
    id: ID!
    application: Application!
    eventSpec: EventSpec!
    eventType: String!
    publishUrl: String!
    version: String!
    features: [Feature!]!
  }

  type DashboardStats {
    totalSquads: Int!
    totalEngineers: Int!
    orgHealth: Float!
    globalHealth: Float!
    regions: Int!
    securityAuditStatus: String!
    lastScanAgo: String!
  }

  type ApprovalStats {
    activeRequests: Int!
    avgDecisionTimeHours: Float!
  }

  type Query {
    environments: [Environment!]!
    environment(id: ID!): Environment
    teams(environmentId: ID): [Team!]!
    team(id: ID!): Team
    applications(category: String, environmentId: ID): [Application!]!
    application(id: ID!): Application
    approvals(status: ApprovalStatus, environmentId: ID): [Approval!]!
    approvalStats(environmentId: ID): ApprovalStats!
    catalogueSpecs(search: String): [ApiSpec!]!
    apiSpec(id: ID!): ApiSpec
    eventSpecs(search: String): [EventSpec!]!
    eventSpec(id: ID!): EventSpec
    dashboardStats(environmentId: ID): DashboardStats!
  }

  type Mutation {
    approveRequest(id: ID!): Approval!
    rejectRequest(id: ID!): Approval!

    createTeam(input: CreateTeamInput!): Team!
    updateTeam(id: ID!, input: UpdateTeamInput!): Team!
    deleteTeam(id: ID!): Boolean!

    addTeamMember(teamId: ID!, input: AddTeamMemberInput!): TeamMember!
    removeTeamMember(teamId: ID!, memberId: ID!): Boolean!

    createApplication(input: CreateApplicationInput!): Application!
    updateApplication(id: ID!, input: UpdateApplicationInput!): Application!
    deleteApplication(id: ID!): Boolean!

    createApiSpec(input: CreateApiSpecInput!): ApiSpec!
  }

  input CreateTeamInput {
    name: String!
    description: String!
    environmentId: ID!
  }

  input UpdateTeamInput {
    name: String
    description: String
  }

  input AddTeamMemberInput {
    name: String!
    role: String!
    accessLevel: AccessLevel!
  }

  input CreateApplicationInput {
    name: String!
    description: String!
    category: String!
    teamId: ID!
    environmentId: ID!
  }

  input UpdateApplicationInput {
    name: String
    description: String
    category: String
    status: AppStatus
  }

  input CreateApiSpecInput {
    name: String!
    description: String!
    version: String!
    maintainedBy: String!
    tags: [String!]
  }
`;
