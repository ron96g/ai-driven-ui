# DevLuminary Portal - Implementation Plan

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| GraphQL Server | Apollo Server (via Next.js API route) |
| GraphQL Client | Apollo Client |
| Styling | Tailwind CSS v4 with M3 color tokens from Stitch mockups |
| Icons | Google Material Symbols Outlined (variable font) |
| Fonts | Manrope (headlines), Inter (body/labels) |

---

## Domain Model

```
Environment
└── Team (user belongs to N teams)
    ├── TeamMember[]
    ├── Application[]
    │   ├── Subscription[] (consuming an API)
    │   ├── Exposure[] (exposing an API)
    │   ├── Deployment[]
    │   └── TechSpecs
    └── Approval[] (for subscriptions, access, deployments)

ApiSpec (catalogue items)
├── Endpoint[]
│   ├── Parameter[]
│   ├── RequestBody
│   └── ApiResponse[]
└── Tags, version, status, type
```

---

## Phase 1: Project Scaffolding & Design System

### 1.1 Initialize Next.js Project
- `create-next-app` with TypeScript, App Router, Tailwind CSS, ESLint
- Configure `tsconfig.json` path aliases (`@/components`, `@/lib`, `@/graphql`)

### 1.2 Tailwind Configuration - M3 Design Tokens
- Port full M3 color palette from Stitch mockups into `tailwind.config.ts`
  - 40+ semantic color tokens (primary, primary-container, surface hierarchy, tertiary, error, etc.)
  - Custom `fontFamily` (headline: Manrope, body/label: Inter)
  - Custom `borderRadius` scale (0.125rem default through 0.75rem full)
- Load Google Fonts (Manrope, Inter) and Material Symbols
- Global CSS utilities: `.glass-panel`, `.magenta-gradient`, `.tonal-transition`

### 1.3 Directory Structure

```
src/
├── app/
│   ├── layout.tsx                  # Root layout (fonts, providers)
│   ├── page.tsx                    # Redirect to /dashboard/teams
│   ├── api/graphql/route.ts        # Apollo Server endpoint
│   ├── dashboard/
│   │   ├── layout.tsx              # Dashboard layout (TopNav + SideNav)
│   │   ├── teams/
│   │   │   ├── page.tsx            # Teams list
│   │   │   └── [teamId]/
│   │   │       └── page.tsx        # Team details
│   │   ├── applications/
│   │   │   ├── page.tsx            # Applications list
│   │   │   └── [appId]/
│   │   │       └── page.tsx        # Application details
│   │   └── approvals/
│   │       └── page.tsx            # Approvals list
│   └── catalogue/
│       ├── layout.tsx              # Catalogue layout (TopNav, no sidebar)
│       ├── page.tsx                # API/Event catalogue listing
│       └── [specId]/
│           ├── layout.tsx          # API reference sidebar layout
│           └── page.tsx            # API specification details
├── components/
│   ├── layout/
│   │   ├── TopNavBar.tsx
│   │   ├── SideNavBar.tsx
│   │   └── DashboardShell.tsx
│   ├── ui/
│   │   ├── StatCard.tsx
│   │   ├── StatusBadge.tsx
│   │   ├── DataTable.tsx
│   │   ├── Breadcrumbs.tsx
│   │   ├── SearchInput.tsx
│   │   ├── Pagination.tsx
│   │   ├── MetricCard.tsx
│   │   └── ActionButton.tsx
│   ├── teams/
│   │   ├── TeamCard.tsx
│   │   ├── MemberCard.tsx
│   │   └── TeamStatsBar.tsx
│   ├── applications/
│   │   ├── ApplicationTable.tsx
│   │   ├── ApplicationHeader.tsx
│   │   ├── DeploymentHistory.tsx
│   │   └── TechSpecsCard.tsx
│   ├── catalogue/
│   │   ├── CatalogueCard.tsx
│   │   ├── FeaturedCard.tsx
│   │   ├── FilterBar.tsx
│   │   └── PromoBanner.tsx
│   ├── approvals/
│   │   ├── ApprovalTable.tsx
│   │   └── ApprovalStatsBar.tsx
│   └── api-spec/
│       ├── EndpointBadge.tsx
│       ├── ParameterTable.tsx
│       ├── RequestBodyViewer.tsx
│       ├── ResponseAccordion.tsx
│       ├── TryItOutConsole.tsx
│       └── ApiReferenceSidebar.tsx
├── graphql/
│   ├── schema/
│   │   ├── typeDefs.ts             # Full GraphQL SDL
│   │   └── resolvers.ts            # Resolvers wired to mock data
│   ├── mock-data/
│   │   ├── environments.ts
│   │   ├── teams.ts
│   │   ├── members.ts
│   │   ├── applications.ts
│   │   ├── subscriptions.ts
│   │   ├── exposures.ts
│   │   ├── approvals.ts
│   │   └── api-specs.ts
│   ├── queries/
│   │   ├── teams.ts
│   │   ├── applications.ts
│   │   ├── approvals.ts
│   │   └── catalogue.ts
│   └── client.ts                   # Apollo Client setup
└── lib/
    ├── providers.tsx               # ApolloProvider wrapper
    └── utils.ts                    # Shared utilities
```

---

## Phase 2: GraphQL Schema & Mock Data

### 2.1 Full Domain Schema (SDL)

```graphql
type Environment {
  id: ID!
  name: String!
  teams: [Team!]!
}

type Team {
  id: ID!
  name: String!
  description: String!
  icon: String!
  status: TeamStatus!
  memberCount: Int!
  activeProjects: Int!
  members: [TeamMember!]!
  applications: [Application!]!
  techStack: [String!]!
  uptime: Float!
  incidents: Int!
  latencyMs: Int!
  pendingApprovals: [Approval!]!
}

enum TeamStatus {
  HIGH_VELOCITY
  SCALING
  MAINTENANCE
  ACTIVE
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
  icon: String!
  status: AppStatus!
  version: String!
  category: String!
  lastDeployment: Deployment
  deploymentHistory: [Deployment!]!
  techSpecs: TechSpecs!
  team: Team!
  subscriptions: [Subscription!]!
  exposures: [Exposure!]!
  uptimePercent: Float!
  p95LatencyMs: Int!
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

type Deployment {
  id: ID!
  version: String!
  environment: String!
  deployedBy: String!
  deployedByAvatarUrl: String
  deployedAt: String!
  result: DeployResult!
}

enum DeployResult {
  SUCCESS
  FAILED
}

type Subscription {
  id: ID!
  apiSpec: ApiSpec!
  application: Application!
  status: SubscriptionStatus!
  approvedAt: String
}

enum SubscriptionStatus {
  ACTIVE
  PENDING
  REVOKED
}

type Exposure {
  id: ID!
  application: Application!
  apiSpec: ApiSpec!
  version: String!
}

type Approval {
  id: ID!
  requesterTeam: String!
  requesterName: String!
  targetResource: String!
  targetResourceIcon: String!
  type: ApprovalType!
  priority: Priority!
  status: ApprovalStatus!
  category: String!
  createdAt: String!
}

enum ApprovalType {
  SUBSCRIPTION
  ACCESS
  DEPLOYMENT
}

enum Priority {
  HIGH
  MEDIUM
  LOW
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
  type: SpecType!
  status: SpecStatus!
  icon: String!
  maintainedBy: String!
  tags: [String!]!
  updatedAt: String!
  featured: Boolean!
  endpoints: [Endpoint!]!
}

enum SpecType {
  REST
  GRAPHQL
  ASYNC_API
  OPENAPI
  LEGACY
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

type DashboardStats {
  totalSquads: Int!
  totalEngineers: Int!
  activeDeployments: Int!
  orgHealth: Float!
  globalHealth: Float!
  totalDeployments: Int!
  regions: Int!
  securityAuditStatus: String!
  lastScanAgo: String!
}

type ApprovalStats {
  activeRequests: Int!
  urgentPriority: Int!
  avgDecisionTimeHours: Float!
}

type Query {
  environment(id: ID!): Environment
  teams: [Team!]!
  team(id: ID!): Team
  applications(category: String): [Application!]!
  application(id: ID!): Application
  approvals(status: ApprovalStatus): [Approval!]!
  approvalStats: ApprovalStats!
  catalogueSpecs(type: SpecType, search: String): [ApiSpec!]!
  apiSpec(id: ID!): ApiSpec
  dashboardStats: DashboardStats!
}

type Mutation {
  approveRequest(id: ID!): Approval!
  rejectRequest(id: ID!): Approval!
}
```

### 2.2 Mock Data
Extract all sample data from the 7 Stitch HTML mockups into typed TypeScript fixtures:
- **4 teams**: Core Platform, Merchant Exp, Cloud Infra, Mobile Core
- **6 applications**: kube-scheduler-v2, auth-db-proxy, push-gateway-service, user-profile-sync, Global-Traffic-Router, Kube-Auto-Scaler
- **5 API specs**: Core Payments REST, User Lifecycle Events, Inventory GraphQL, IAM Identity Provider, Legacy Email Dispatch
- **3 approvals**: Subscription (Mobile Apps -> Core Payments API), Access (BI Tools -> S3 Bucket), Deployment (Internal Admin -> User Signup Event)
- **4 team members**: Alex Rivera (Lead Architect/Admin), Sarah Chen (DevOps/Member), Marcus Thorne (SRE/Member), Liam Vance (On-call)
- **Dashboard stats**: 24 squads, 142 engineers, 1,084 deployments, 98.2% health

### 2.3 Apollo Server Setup
- Create `app/api/graphql/route.ts` using `@as-integrations/next`
- Wire resolvers to mock data with simulated relationships
- Support basic filtering (approvals by status, catalogue specs by type/search)

---

## Phase 3: Layout Components

### 3.1 Root Layout (`app/layout.tsx`)
- Google Fonts loading (Manrope + Inter)
- Material Symbols font link
- ApolloProvider wrapper
- Global Tailwind styles

### 3.2 TopNavBar
- Fixed top bar with brand logo ("DevLuminary")
- Navigation links: Dashboard, Catalogue (active state: magenta text + bottom border)
- Search input, notification bell, help icon, user avatar
- Glassmorphic blur background (`bg-white/80 backdrop-blur-xl`)
- Bottom accent gradient line

### 3.3 SideNavBar (Dashboard pages only)
- Fixed left sidebar (w-64) with pink tint background (`bg-[#fff0f2]`)
- Section header ("Dashboard" / "Technical Operations")
- Nav links: Teams, Applications, Approvals
- Active state: pill-shaped white bg, `rounded-l-full`, magenta text, filled icon
- Inactive: hover `translate-x-1` animation
- System status indicator at bottom

### 3.4 Dashboard Layout
- Composes TopNav + SideNav + main content area (`ml-64 pt-16`)

### 3.5 Catalogue Layout
- TopNav only, no sidebar on listing page
- Full-width content with `max-w-7xl` centered

### 3.6 API Spec Detail Layout
- TopNav + custom API Reference sidebar (navigation for endpoints, resources)

---

## Phase 4: Page Implementation (7 screens)

### 4.1 Dashboard: Teams (`/dashboard/teams`)
- Page header: "Developer Teams" with gradient "Create Team" button
- Stats tonal bar: 4 metric cards (Total Squads, Engineers, Deployments, Org Health)
- Team bento grid: 3-column responsive grid of TeamCards
  - Each card: icon, status badge, name, description, member count, active projects dots, "View Squad Specs" button
  - Hover: shadow expansion with primary color tint
- Floating action button (magenta, bottom-right corner)

### 4.2 Dashboard: Team Details (`/dashboard/teams/[teamId]`)
- Breadcrumbs: Teams > [Team Name]
- Editorial header: team name with italic accent, description, Edit Team / Add Member buttons
- 12-column bento grid:
  - **Col-span-8**: Team members grid (2x2 cards with avatar, name, role, access badge) + "Applications Owned" section (glassmorphic cards with status indicators)
  - **Col-span-4**: Monthly uptime card (dark gradient bg, 99.998%), pending approvals widget (approve/deny actions), tech stack tags

### 4.3 Dashboard: Applications (`/dashboard/applications`)
- Breadcrumbs: Catalogue > Applications
- Header with "Export Report" and "Register New App" (gradient) buttons
- Applications grouped by category, each with:
  - Divider header with icon, category name, app count badge
  - Data table: app name + icon, status badge, version tag, last deployment timestamp, actions menu
- Stats bento footer: Global Health (98.2%), Total Deployments (1,429), Security Audit (gradient card)

### 4.4 Dashboard: Application Details (`/dashboard/applications/[appId]`)
- Breadcrumbs: Applications > [App Name]
- App header: icon, name, description, status badge, version, last deploy time, View Logs / Redeploy buttons
- 3-column grid (`lg:grid-cols-3`):
  - **Col-span-2**: Service Uptime card + P95 Latency card (with mini bar charts), Deployment History table (version, environment badge, deployed by, result icon)
  - **Col-span-1**: Technical Specs card (language, infra, database, repo link), Service Ownership card (team + on-call engineer), Quick action grid (API Docs, Grafana)
- Footer with copyright and links

### 4.5 Catalogue: APIs & Events (`/catalogue`)
- Full-width layout, centered `max-w-7xl`
- Editorial header: "Technical Inventory" label, "Catalogue" title, description
- Tab filter pills (All / APIs / Events)
- Search/filter section: search input, sort dropdown, "Advanced Filters" button
- Asymmetric bento grid (`grid-cols-12`):
  - Featured card (col-span-8): large, gradient accent, status badge, version, team avatars
  - Side card (col-span-4): event stream card with AsyncAPI badge
  - 3x regular cards (col-span-4 each): icon, version badge, name, tags
- Promotional CTA banner: magenta gradient, "Missing a Specification?", glassmorphic code window decoration
- Pagination: numbered circles with chevron navigation

### 4.6 API Specification Details (`/catalogue/[specId]`)
- **Left sidebar** (w-72): API Reference navigation
  - Sections: Getting Started (Introduction, Authentication), Payments (Endpoints with sub-links), Resources (Rate Limits, Webhooks, SDKs)
  - API Status indicator, Support/Feedback links
- **Center column** (xl:col-span-7):
  - Breadcrumbs: Catalogue > Core Payments API > Endpoints
  - Endpoint badge: `POST /v1/payments`
  - Title: "Create a Payment" + description
  - Authentication section: Bearer Token callout with border-left accent
  - Header Parameters table: name, type, required/optional badge, description
  - Request Body: dark code block with schema/example tabs
  - Responses: expandable accordion (200 OK with body, 400 Bad Request collapsed)
- **Right column** (xl:col-span-5): sticky "Try It Out" console
  - Dark panel with terminal chrome dots
  - cURL snippet with syntax highlighting + copy button
  - Interactive inputs (Secret Key, Idempotency Key)
  - "Send Request" gradient button
  - Sandbox mode notice
  - API Metrics image card at bottom

### 4.7 Dashboard: Approvals (`/dashboard/approvals`)
- Header: "Pending Approvals" title + "View History" gradient button
- Stats bar: 3 cards (Active Requests: 08, Urgent Priority: 02, Avg Decision Time: 4.2h)
  - Each with colored icon container (magenta gradient, error red, green)
- Approval tables grouped by category:
  - **Cloud Infrastructure** (3 Pending): divider header with primary accent bar
  - **FinTech Core** (1 Pending): table with error left border (urgent)
  - Table columns: Requester Team, Target Resource (with icon), Type badge, Priority bar (colored), Status (with pulse dot), Actions (Approve/Reject buttons)
- Footer: "Showing 3 of 8 total pending requests", Export Report / Help Center links

---

## Phase 5: Integration & Polish

### 5.1 Apollo Client Integration
- Create typed query hooks for each page using `@apollo/client`
- Wire all pages to fetch from `/api/graphql`
- Loading states with skeleton/shimmer components
- Error boundaries with fallback UI

### 5.2 Navigation & Routing
- Client-side navigation with `next/link` between all pages
- Active link highlighting in both TopNav and SideNav
- Team cards → `/dashboard/teams/[teamId]`
- Application rows → `/dashboard/applications/[appId]`
- Catalogue cards → `/catalogue/[specId]`
- Breadcrumb links functional

### 5.3 Interactive Features
- Tab filtering on catalogue page (All/APIs/Events) — client-side filter
- Approve/Reject mutations on approvals page (update mock state)
- Response accordion expand/collapse on API spec page
- Search input filtering (client-side for mock data)

### 5.4 Final Polish
- All hover/active transitions matching mockups
- Responsive breakpoints (desktop-focused, md/lg adaptive)
- Verify M3 color tokens render correctly across all pages
- Consistent spacing, typography, and component patterns
- Dark mode class support (stretch goal — mockups only show light mode)

---

## Execution Order

| Step | Task | Dependencies | Est. Files |
|------|------|-------------|-----------|
| 1 | Init Next.js + Tailwind + TypeScript | None | 5-8 |
| 2 | Configure Tailwind M3 tokens + global styles | Step 1 | 2-3 |
| 3 | GraphQL schema (typeDefs + enums) | None | 1-2 |
| 4 | Mock data fixtures | Step 3 | 8 |
| 5 | Apollo Server route + resolvers | Steps 3-4 | 2 |
| 6 | Apollo Client setup + providers | Step 1 | 2 |
| 7 | Layout components (TopNav, SideNav, shells) | Steps 1-2 | 4-5 |
| 8 | Teams list page | Steps 5-7 | 3-4 |
| 9 | Team details page | Step 8 | 2-3 |
| 10 | Applications list page | Steps 5-7 | 3-4 |
| 11 | Application details page | Step 10 | 3-4 |
| 12 | Catalogue page | Steps 5-7 | 4-5 |
| 13 | API spec details page | Step 12 | 5-6 |
| 14 | Approvals page | Steps 5-7 | 3-4 |
| 15 | Navigation wiring + integration polish | Steps 8-14 | 2-3 |

**Estimated total: ~45-55 files**

---

## Reference Assets

All design reference files are in `stitch-assets/`:
- `stitch-assets/screenshots/` — 7 PNG screenshots from Stitch
- `stitch-assets/html/` — 7 self-contained HTML mockups with embedded Tailwind config
