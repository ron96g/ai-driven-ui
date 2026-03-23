# DevLuminary Portal — Entity Relationship Diagram

## ER Diagram

```mermaid
erDiagram
    Environment {
        ID id PK
        String name
        String color
        EnvironmentStatus status
    }

    Team {
        ID id PK
        String name
        String description
        ID environmentId FK
        Int memberCount
        Int activeProjects
        Int incidents
        StringArray techStack
    }

    TeamMember {
        ID id PK
        String name
        String role
        String avatarUrl "nullable"
        AccessLevel accessLevel
    }

    Application {
        ID id PK
        String name
        String description
        AppStatus status
        String category
        ID environmentId FK
        ID teamId FK
        String clientId
        String clientSecret
        String tokenUrl
        String gatewayUrl
    }

    TechSpecs {
        String language
        String infrastructure
        String database
        String repository
    }

    Feature {
        FeatureType type
        Boolean enabled
        JSON config "nullable"
        String description "nullable"
    }

    ApiSubscription {
        ID id PK
        ID apiSpecId FK
        ID applicationId FK
        String basePath
        String url
        SubscriptionStatus status
        String approvedAt "nullable"
    }

    Exposure {
        ID id PK
        ID applicationId FK
        ID apiSpecId FK
        String basePath
        String version
    }

    Approval {
        ID id PK
        String requesterTeam
        String requesterName
        String targetResource
        String targetResourceIcon
        ApprovalType type
        ApprovalStatus status
        String category
        ApprovalStrategy strategy
        ID environmentId FK
        String createdAt
    }

    ApiSpec {
        ID id PK
        String name
        String description
        String version
        SpecStatus status
        String maintainedBy
        StringArray tags
        String updatedAt
        Boolean featured
    }

    Endpoint {
        ID id PK
        HttpMethod method
        String path
        String summary
        String description
        String authentication
        String requestBody "nullable"
    }

    Parameter {
        String name
        String type
        Boolean required
        String description
    }

    ApiResponse {
        Int statusCode
        String label
        String description
        String body "nullable"
    }

    EventSpec {
        ID id PK
        String name
        String description
        String version
        SpecStatus status
        String maintainedBy
        StringArray tags
        String updatedAt
        Boolean featured
    }

    EventType {
        ID id PK
        String eventName
        String summary
        String description
        String payloadSchema
    }

    EventSubscription {
        ID id PK
        ID eventSpecId FK
        ID applicationId FK
        String eventType
        EventDeliveryMethod deliveryMethod
        String url
        SubscriptionStatus status
        String approvedAt "nullable"
    }

    EventExposure {
        ID id PK
        ID applicationId FK
        ID eventSpecId FK
        String eventType
        String publishUrl
        String version
    }

    DashboardStats {
        Int totalSquads
        Int totalEngineers
        Float orgHealth
        Float globalHealth
        Int regions
        String securityAuditStatus
        String lastScanAgo
    }

    ApprovalStats {
        Int activeRequests
        Float avgDecisionTimeHours
    }

    %% ── Relationships ──

    Environment ||--o{ Team : "scopes"
    Environment ||--o{ Application : "scopes"
    Environment ||--o{ Approval : "scopes"

    Team ||--o{ TeamMember : "has members"
    Team ||--o{ Application : "owns"
    Team ||--o{ Approval : "has pending"

    Application ||--|| TechSpecs : "embeds"
    Application ||--o{ Feature : "has features"
    Application ||--o{ ApiSubscription : "subscribes via"
    Application ||--o{ Exposure : "exposes via"

    ApiSubscription }o--|| ApiSpec : "subscribes to"
    ApiSubscription ||--o{ Feature : "has features"

    Exposure }o--|| ApiSpec : "exposes"
    Exposure ||--o{ Feature : "has features"

    ApiSpec ||--o{ Endpoint : "defines"
    ApiSpec ||--o{ Exposure : "exposed by"

    Endpoint ||--o{ Parameter : "has params"
    Endpoint ||--o{ ApiResponse : "has responses"

    EventSpec ||--o{ EventType : "defines"
    EventSpec ||--o{ EventExposure : "exposed by"

    Application ||--o{ EventSubscription : "consumes via"
    Application ||--o{ EventExposure : "publishes via"

    EventSubscription }o--|| EventSpec : "subscribes to"
    EventSubscription ||--o{ Feature : "has features"

    EventExposure }o--|| EventSpec : "exposes"
    EventExposure ||--o{ Feature : "has features"
```

## Relationship Summary

### Core Entity Relationships

| From | To | Cardinality | Description |
|------|----|-------------|-------------|
| Environment | Team | 1:N | Teams are scoped to an environment |
| Environment | Application | 1:N | Applications are scoped to an environment |
| Environment | Approval | 1:N | Approvals are scoped to an environment |
| Team | TeamMember | 1:N | A team has many members |
| Team | Application | 1:N | A team owns many applications |
| Team | Approval | 1:N | A team has pending approvals |
| Application | TechSpecs | 1:1 | Embedded technical specifications |
| Application | Feature | 1:N | Embedded feature toggles |
| Application | ApiSubscription | 1:N | An app holds many subscriptions |
| Application | Exposure | 1:N | An app holds many exposures |
| ApiSubscription | ApiSpec | N:1 | A subscription targets one API spec |
| ApiSubscription | Feature | 1:N | Embedded feature toggles |
| Exposure | ApiSpec | N:1 | An exposure targets one API spec |
| Exposure | Feature | 1:N | Embedded feature toggles |
| ApiSpec | Endpoint | 1:N | An API spec defines many endpoints |
| ApiSpec | Exposure | 1:N | Reverse lookup — which exposures reference this spec |
| Endpoint | Parameter | 1:N | Embedded parameters |
| Endpoint | ApiResponse | 1:N | Embedded response definitions |
| Application | EventSubscription | 1:N | An app holds many event subscriptions |
| Application | EventExposure | 1:N | An app holds many event exposures |
| EventSubscription | EventSpec | N:1 | A subscription targets one event spec |
| EventSubscription | Feature | 1:N | Embedded feature toggles |
| EventExposure | EventSpec | N:1 | An exposure targets one event spec |
| EventExposure | Feature | 1:N | Embedded feature toggles |
| EventSpec | EventType | 1:N | An event spec defines many event types |
| EventSpec | EventExposure | 1:N | Reverse lookup — which exposures reference this spec |

### Many-to-Many (via Join Entities)

| Entity A | Entity B | Join Entity | Description |
|----------|----------|-------------|-------------|
| Application | ApiSpec | **ApiSubscription** | Apps subscribe to API specs |
| Application | ApiSpec | **Exposure** | Apps expose API specs to consumers |
| Application | EventSpec | **EventSubscription** | Apps subscribe to event specs |
| Application | EventSpec | **EventExposure** | Apps expose/publish event specs |

### Bidirectional Navigation Paths

| Path | Forward | Reverse |
|------|---------|---------|
| Team <-> Application | `Team.applications` | `Application.team` |
| Application <-> ApiSubscription | `Application.subscriptions` | `ApiSubscription.application` |
| Application <-> Exposure | `Application.exposures` | `Exposure.application` |
| ApiSpec <-> Exposure | `ApiSpec.exposures` | `Exposure.apiSpec` |
| Application <-> EventSubscription | `Application.eventSubscriptions` | `EventSubscription.application` |
| Application <-> EventExposure | `Application.eventExposures` | `EventExposure.application` |
| EventSpec <-> EventExposure | `EventSpec.exposures` | `EventExposure.eventSpec` |

### Environment Scoping

The `Environment` entity acts as a **global scope filter**. The following entities are scoped by environment:

- **Team** — via `environmentId`
- **Application** — via `environmentId`
- **Approval** — via `environmentId`

The following entities inherit environment scope through their parent:

- **TeamMember** — through Team
- **ApiSubscription** — through Application
- **Exposure** — through Application
- **EventSubscription** — through Application
- **EventExposure** — through Application

The following are **global** (not environment-scoped):

- **ApiSpec** (the catalogue is shared across all environments)
- **EventSpec** (the catalogue is shared across all environments)
- **DashboardStats** / **ApprovalStats** (aggregates, optionally filtered)

### Embedded Value Objects (no independent identity)

| Type | Embedded In | Notes |
|------|-------------|-------|
| TechSpecs | Application | 1:1, no `id` field |
| Feature | Application, ApiSubscription, Exposure, EventSubscription, EventExposure | 1:N, no `id` field, independent per entity |
| Parameter | Endpoint | 1:N, no `id` field |
| ApiResponse | Endpoint | 1:N, no `id` field |

### Enums

| Enum | Used By |
|------|---------|
| `EnvironmentStatus` | Environment.status |
| `AccessLevel` | TeamMember.accessLevel |
| `AppStatus` | Application.status |
| `SubscriptionStatus` | ApiSubscription.status, EventSubscription.status |
| `FeatureType` | Feature.type |
| `ApprovalType` | Approval.type |
| `ApprovalStrategy` | Approval.strategy |
| `ApprovalStatus` | Approval.status |
| `SpecStatus` | ApiSpec.status, EventSpec.status |
| `HttpMethod` | Endpoint.method |
| `EventDeliveryMethod` | EventSubscription.deliveryMethod |
