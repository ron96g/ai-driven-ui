# DevLuminary Portal - Entity Definitions

This document defines the entity classes, their attributes, and relationships for the portal's data model.

---

## Enums

### AccessLevel
| Value | Display Label |
|-------|--------------|
| ADMIN | Admin |
| MEMBER | Member |
| ON_CALL | On-Call |

### AppStatus
| Value | Display Label |
|-------|--------------|
| HEALTHY | Healthy |
| WARNING | Warning |
| DOWN | Down |

### ApprovalType
| Value | Display Label |
|-------|--------------|
| SUBSCRIPTION | Subscription |

### ApprovalStatus
| Value | Display Label |
|-------|--------------|
| IN_REVIEW | In Review |
| PENDING | Pending |
| URGENT_REVIEW | Urgent Review |
| APPROVED | Approved |
| REJECTED | Rejected |

### SpecStatus
| Value | Display Label |
|-------|--------------|
| STABLE | Stable |
| BETA | Beta |
| DEPRECATED | Deprecated |

### HttpMethod
| Value | Display Label |
|-------|--------------|
| GET | GET |
| POST | POST |
| PUT | PUT |
| PATCH | PATCH |
| DELETE | DELETE |

### SubscriptionStatus
| Value | Display Label |
|-------|--------------|
| ACTIVE | Active |
| PENDING | Pending |
| REVOKED | Revoked |

### ApprovalStrategy
| Value | Display Label |
|-------|--------------|
| AUTO | Auto |
| SIMPLE | Simple |
| FOUR_EYES | Four Eyes |

---

## Entity Classes

### DashboardStats

Singleton aggregate providing portal-wide statistics.

| Attribute | Type | Description |
|-----------|------|-------------|
| totalSquads | Int | Total number of engineering squads/teams |
| totalEngineers | Int | Total number of engineers across all teams |
| orgHealth | Float | Organization-wide health percentage (0-100) |
| globalHealth | Float | Global system health percentage (0-100) |
| regions | Int | Number of deployment regions |
| securityAuditStatus | String | Current security audit result (e.g. "Passed", "Clean") |
| lastScanAgo | String | Human-readable time since last security scan |

**Used on pages:** Teams list (stats bar), Applications list (footer stats)

---

### ApprovalStats

Singleton aggregate providing approval-related statistics.

| Attribute | Type | Description |
|-----------|------|-------------|
| activeRequests | Int | Number of active (non-resolved) approval requests |
| avgDecisionTimeHours | Float | Average time to reach a decision (in hours) |

**Used on pages:** Approvals list (stats bar)

---

### Team

An engineering squad or team within the organization.

| Attribute | Type | Description |
|-----------|------|-------------|
| id | ID | Unique identifier |
| name | String | Team display name |
| description | String | Team purpose and responsibilities |
| memberCount | Int | Total number of team members (may exceed modeled members) |
| activeProjects | Int | Number of currently active projects |
| techStack | [String] | List of technologies used by the team |
| incidents | Int | Number of active incidents |

**Relationships:**

| Relationship | Cardinality | Target | Description |
|-------------|-------------|--------|-------------|
| members | has many | TeamMember | Team members (via memberIds) |
| applications | has many | Application | Applications owned by this team (via applicationIds) |
| pendingApprovals | has many | Approval | Pending approval requests for this team (via pendingApprovalIds) |

**Used on pages:** Teams list (cards), Team details (header, sidebar metrics)

---

### TeamMember

An individual member of a team.

| Attribute | Type | Description |
|-----------|------|-------------|
| id | ID | Unique identifier |
| name | String | Full name |
| role | String | Job title/role description |
| avatarUrl | String? | URL to avatar image (nullable) |
| accessLevel | AccessLevel | Permission level within the team |

**Relationships:**

| Relationship | Cardinality | Target | Description |
|-------------|-------------|--------|-------------|
| team | belongs to | Team | The team this member belongs to (implicit via Team.memberIds) |

**Used on pages:** Team details (member grid), Application details (service ownership - on-call)

---

### Application

A logical application or service.

| Attribute | Type | Description |
|-----------|------|-------------|
| id | ID | Unique identifier |
| name | String | Application name |
| description | String | Short description of the application's purpose |
| status | AppStatus | Current health status |
| category | String | Grouping category (e.g., "Infrastructure", "Platform Services") |
| clientId | String | OAuth client ID or similar identifier for API access |
| clientSecret | String | OAuth client secret or similar credential for API access |
| tokenUrl | String | URL for obtaining access tokens |
| gatewayUrl | String | Base URL for accessing the application's API |

**Relationships:**

| Relationship | Cardinality | Target | Description |
|-------------|-------------|--------|-------------|
| team | belongs to | Team | Owning team (via teamId) |
| techSpecs | has one | TechSpecs | Technical specifications (embedded) |
| subscriptions | has many | ApiSubscription | API subscriptions consumed (via subscriptionIds) |
| exposures | has many | Exposure | APIs exposed by this app (via exposureIds) |

**Constraint:** Each Application belongs to exactly one Team.

**Used on pages:** Applications list (table rows), Application details (header, credentials), Team details (owned apps)

---

### TechSpecs

Technical specifications for an application (embedded, not a standalone entity).

| Attribute | Type | Description |
|-----------|------|-------------|
| language | String | Primary programming language and version |
| infrastructure | String | Hosting/infrastructure platform |
| database | String | Primary database technology |
| repository | String | Source code repository URL |

**Used on pages:** Application details (tech specs card)

---

### Approval

A pending or resolved approval request.

| Attribute | Type | Description |
|-----------|------|-------------|
| id | ID | Unique identifier |
| requesterTeam | String | Name of the team requesting approval |
| requesterName | String | Name of the individual requester |
| targetResource | String | Name of the resource being requested |
| targetResourceIcon | String | Material Symbol icon for the target resource |
| type | ApprovalType | Category of approval (subscription only) |
| status | ApprovalStatus | Current approval status |
| category | String | Grouping category for display (e.g., "Cloud Infrastructure", "FinTech Core") |
| strategy | ApprovalStrategy | Approval strategy: AUTO, SIMPLE, or FOUR_EYES (configured per Exposure) |
| createdAt | String | ISO 8601 timestamp of when the request was created |

**Relationships:**

| Relationship | Cardinality | Target | Description |
|-------------|-------------|--------|-------------|
| team | displayed on | Team | Shown on team detail page (via Team.pendingApprovalIds) |

**Used on pages:** Approvals list (grouped tables), Team details (pending approvals widget)

---

### ApiSpec

An API specification in the catalogue.

| Attribute | Type | Description |
|-----------|------|-------------|
| id | ID | Unique identifier |
| name | String | API/spec display name |
| description | String | Description of what the API does |
| version | String | Current version string |
| status | SpecStatus | Maturity status |
| maintainedBy | String | Name of the maintaining team |
| tags | [String] | Categorization tags |
| updatedAt | String | ISO 8601 timestamp of last update |
| featured | Boolean | Whether to highlight in the catalogue |

**Relationships:**

| Relationship | Cardinality | Target | Description |
|-------------|-------------|--------|-------------|
| endpoints | has many | Endpoint | API endpoints defined in this spec |

**Used on pages:** Catalogue listing (cards), API spec details (full reference)

---

### Endpoint

An individual endpoint within an API specification.

| Attribute | Type | Description |
|-----------|------|-------------|
| id | ID | Unique identifier |
| method | HttpMethod | HTTP method |
| path | String | URL path pattern |
| summary | String | Brief title for the endpoint |
| description | String | Detailed description of what the endpoint does |
| authentication | String | Authentication method required |
| requestBody | String? | JSON string representing the request body schema/example (nullable) |

**Relationships:**

| Relationship | Cardinality | Target | Description |
|-------------|-------------|--------|-------------|
| apiSpec | belongs to | ApiSpec | Parent API specification (implicit) |
| parameters | has many | Parameter | Request parameters |
| responses | has many | ApiResponse | Possible response definitions |

**Used on pages:** API spec details (endpoint docs, sidebar navigation, try-it-out console)

---

### Parameter

A parameter for an API endpoint (embedded within Endpoint).

| Attribute | Type | Description |
|-----------|------|-------------|
| name | String | Parameter name |
| type | String | Data type (e.g., "string", "integer") |
| required | Boolean | Whether the parameter is required |
| description | String | Description of what the parameter does |

**Used on pages:** API spec details (parameter table, try-it-out inputs)

---

### ApiResponse

A possible response from an API endpoint (embedded within Endpoint).

| Attribute | Type | Description |
|-----------|------|-------------|
| statusCode | Int | HTTP status code |
| label | String | Short label (e.g., "OK", "Bad Request") |
| description | String | Description of when this response occurs |
| body | String? | JSON string of example response body (nullable) |

**Used on pages:** API spec details (response accordion)

---

### ApiSubscription

A subscription where an application consumes an API.

| Attribute | Type | Description |
|-----------|------|-------------|
| id | ID | Unique identifier |
| basePath | String | Base URL or path for the API subscription |
| url | String | The specific URL or endpoint the application is subscribed to |
| status | SubscriptionStatus | Current subscription status |
| approvedAt | String? | ISO 8601 timestamp of approval (nullable if pending) |

**Relationships:**

| Relationship | Cardinality | Target | Description |
|-------------|-------------|--------|-------------|
| apiSpec | references | ApiSpec | The API being consumed (via apiSpecId) |
| application | references | Application | The consuming application (via applicationId) |

**Used on pages:** Application details (subscriptions tab/section)

---

### Exposure

A record of an application exposing an API.

| Attribute | Type | Description |
|-----------|------|-------------|
| id | ID | Unique identifier |
| basePath | String | Base URL or path for the exposed API |
| version | String | Version of the exposed API |

**Relationships:**

| Relationship | Cardinality | Target | Description |
|-------------|-------------|--------|-------------|
| application | references | Application | The application exposing the API (via applicationId) |
| apiSpec | references | ApiSpec | The API being exposed (via apiSpecId) |

**Used on pages:** Application details (exposures tab/section)

---

## Relationship Diagram

```
DashboardStats (singleton)
ApprovalStats (singleton)

Team ──has many──► TeamMember
Team ──has many──► Application
Team ──has many──► Approval (pending)

Application ──belongs to──► Team
Application ──has one──► TechSpecs (embedded)
Application ──has many──► ApiSubscription
Application ──has many──► Exposure

ApiSubscription ──references──► ApiSpec
ApiSubscription ──references──► Application

Exposure ──references──► Application
Exposure ──references──► ApiSpec

ApiSpec ──has many──► Endpoint
Endpoint ──has many──► Parameter
Endpoint ──has many──► ApiResponse

Approval ──grouped by──► category (display only)
```

---

## Page → Entity Usage Map

| Page | Primary Entities | Stats Entity |
|------|-----------------|--------------|
| `/dashboard/teams` | Team (list) | DashboardStats |
| `/dashboard/teams/[teamId]` | Team, TeamMember, Application, Approval | — |
| `/dashboard/applications` | Application, Team | DashboardStats |
| `/dashboard/applications/[appId]` | Application, TechSpecs, ApiSubscription, Exposure, Team, TeamMember | — |
| `/dashboard/approvals` | Approval | ApprovalStats |
| `/catalogue` | ApiSpec | — |
| `/catalogue/[specId]` | ApiSpec, Endpoint, Parameter, ApiResponse | — |
