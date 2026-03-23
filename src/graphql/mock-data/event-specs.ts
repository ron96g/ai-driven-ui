export const mockEventSpecs = [
  {
    id: "espec-1",
    name: "User Lifecycle Events",
    description:
      "AsyncAPI event stream for user registration, profile updates, and account deletion. Delivered via SSE or webhook callback.",
    version: "v1.4.0",
    status: "STABLE",
    maintainedBy: "Merchant Exp",
    tags: ["events", "users", "lifecycle", "async"],
    updatedAt: "2026-03-10T12:00:00Z",
    featured: true,
    eventTypes: [
      {
        id: "etype-1",
        eventName: "user.created",
        summary: "User Created",
        description:
          "Fired when a new user account is successfully provisioned. Contains the full user profile at creation time.",
        payloadSchema: JSON.stringify(
          {
            type: "object",
            properties: {
              userId: { type: "string", format: "uuid" },
              email: { type: "string", format: "email" },
              displayName: { type: "string" },
              createdAt: { type: "string", format: "date-time" },
              metadata: {
                type: "object",
                properties: {
                  source: { type: "string", enum: ["web", "mobile", "api"] },
                  ipAddress: { type: "string" },
                },
              },
            },
            required: ["userId", "email", "createdAt"],
          },
          null,
          2,
        ),
      },
      {
        id: "etype-2",
        eventName: "user.updated",
        summary: "User Updated",
        description:
          "Fired when a user profile is modified. Includes only the changed fields alongside the user ID.",
        payloadSchema: JSON.stringify(
          {
            type: "object",
            properties: {
              userId: { type: "string", format: "uuid" },
              changes: {
                type: "object",
                additionalProperties: true,
              },
              updatedAt: { type: "string", format: "date-time" },
              updatedBy: { type: "string" },
            },
            required: ["userId", "changes", "updatedAt"],
          },
          null,
          2,
        ),
      },
      {
        id: "etype-3",
        eventName: "user.deleted",
        summary: "User Deleted",
        description:
          "Fired when a user account is permanently deleted. Consumers should purge related data within the GDPR-mandated window.",
        payloadSchema: JSON.stringify(
          {
            type: "object",
            properties: {
              userId: { type: "string", format: "uuid" },
              deletedAt: { type: "string", format: "date-time" },
              reason: { type: "string", enum: ["user_request", "admin_action", "inactivity"] },
            },
            required: ["userId", "deletedAt"],
          },
          null,
          2,
        ),
      },
    ],
  },
  {
    id: "espec-2",
    name: "Order Processing Events",
    description:
      "Event stream covering the full order lifecycle from creation through fulfillment or cancellation. Ideal for real-time dashboards and downstream processing.",
    version: "v2.0.0",
    status: "STABLE",
    maintainedBy: "Core Platform",
    tags: ["events", "orders", "commerce", "fulfillment"],
    updatedAt: "2026-02-28T09:30:00Z",
    featured: true,
    eventTypes: [
      {
        id: "etype-4",
        eventName: "order.created",
        summary: "Order Created",
        description:
          "Fired when a new order is placed. Contains line items, totals, and customer reference.",
        payloadSchema: JSON.stringify(
          {
            type: "object",
            properties: {
              orderId: { type: "string", format: "uuid" },
              customerId: { type: "string", format: "uuid" },
              items: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    sku: { type: "string" },
                    quantity: { type: "integer" },
                    unitPrice: { type: "number" },
                  },
                },
              },
              total: { type: "number" },
              currency: { type: "string" },
              createdAt: { type: "string", format: "date-time" },
            },
            required: ["orderId", "customerId", "items", "total", "createdAt"],
          },
          null,
          2,
        ),
      },
      {
        id: "etype-5",
        eventName: "order.completed",
        summary: "Order Completed",
        description:
          "Fired when an order is fully fulfilled and shipped. Includes tracking information.",
        payloadSchema: JSON.stringify(
          {
            type: "object",
            properties: {
              orderId: { type: "string", format: "uuid" },
              completedAt: { type: "string", format: "date-time" },
              trackingNumber: { type: "string" },
              carrier: { type: "string" },
            },
            required: ["orderId", "completedAt"],
          },
          null,
          2,
        ),
      },
      {
        id: "etype-6",
        eventName: "order.cancelled",
        summary: "Order Cancelled",
        description:
          "Fired when an order is cancelled before fulfillment. Includes the cancellation reason.",
        payloadSchema: JSON.stringify(
          {
            type: "object",
            properties: {
              orderId: { type: "string", format: "uuid" },
              cancelledAt: { type: "string", format: "date-time" },
              reason: { type: "string" },
              refundAmount: { type: "number" },
            },
            required: ["orderId", "cancelledAt", "reason"],
          },
          null,
          2,
        ),
      },
    ],
  },
  {
    id: "espec-3",
    name: "Infrastructure Alerts",
    description:
      "Real-time infrastructure monitoring events including health checks, resource thresholds, and incident triggers. Powers the alerting pipeline.",
    version: "v0.8.0",
    status: "BETA",
    maintainedBy: "Cloud Infra",
    tags: ["events", "infra", "monitoring", "alerts"],
    updatedAt: "2026-03-18T15:45:00Z",
    featured: false,
    eventTypes: [
      {
        id: "etype-7",
        eventName: "alert.fired",
        summary: "Alert Fired",
        description:
          "Fired when a monitoring threshold is breached. Contains severity, affected resource, and metric values.",
        payloadSchema: JSON.stringify(
          {
            type: "object",
            properties: {
              alertId: { type: "string", format: "uuid" },
              severity: { type: "string", enum: ["critical", "warning", "info"] },
              resource: { type: "string" },
              metric: { type: "string" },
              value: { type: "number" },
              threshold: { type: "number" },
              firedAt: { type: "string", format: "date-time" },
            },
            required: ["alertId", "severity", "resource", "metric", "firedAt"],
          },
          null,
          2,
        ),
      },
      {
        id: "etype-8",
        eventName: "alert.resolved",
        summary: "Alert Resolved",
        description:
          "Fired when a previously active alert returns to normal. Used to auto-close incident tickets.",
        payloadSchema: JSON.stringify(
          {
            type: "object",
            properties: {
              alertId: { type: "string", format: "uuid" },
              resolvedAt: { type: "string", format: "date-time" },
              duration: { type: "string", description: "How long the alert was active" },
            },
            required: ["alertId", "resolvedAt"],
          },
          null,
          2,
        ),
      },
    ],
  },
];

export const mockEventSubscriptions = [
  // ── Production ──────────────────────────────────────────────────────
  {
    id: "esub-1",
    eventSpecId: "espec-1",
    applicationId: "app-3",
    eventType: "user.created",
    deliveryMethod: "SSE",
    url: "https://sse.devluminary.io/events/user.created",
    status: "ACTIVE",
    approvedAt: "2026-02-10T00:00:00Z",
    features: [
      {
        type: "RATE_LIMITING",
        enabled: true,
        config: { maxRpm: 1000, burstSize: 50 },
        description: "1 000 events/min SSE throughput limit",
      },
      {
        type: "RETRY_POLICY",
        enabled: true,
        config: { maxRetries: 5, backoffMs: 1000 },
        description: "5 retries with 1s exponential backoff for missed events",
      },
    ],
  },
  {
    id: "esub-2",
    eventSpecId: "espec-2",
    applicationId: "app-4",
    eventType: "order.completed",
    deliveryMethod: "CALLBACK",
    url: "https://hooks.devluminary.io/app-4/order-completed",
    status: "ACTIVE",
    approvedAt: "2026-01-20T00:00:00Z",
    features: [
      {
        type: "RATE_LIMITING",
        enabled: true,
        config: { maxRpm: 2000, burstSize: 100 },
        description: "2 000 callbacks/min delivery rate",
      },
      {
        type: "BASIC_AUTH",
        enabled: true,
        config: null,
        description: "HTTP Basic auth on callback endpoint",
      },
    ],
  },

  // ── Staging ─────────────────────────────────────────────────────────
  {
    id: "esub-3",
    eventSpecId: "espec-1",
    applicationId: "app-7",
    eventType: "user.updated",
    deliveryMethod: "SSE",
    url: "https://sse.staging.devluminary.io/events/user.updated",
    status: "PENDING",
    approvedAt: null,
    features: [
      {
        type: "REQUEST_LOGGING",
        enabled: true,
        config: { level: "DEBUG", redactHeaders: [] },
        description: "Verbose event delivery logging for staging",
      },
    ],
  },

  // ── Development ─────────────────────────────────────────────────────
  {
    id: "esub-4",
    eventSpecId: "espec-3",
    applicationId: "app-10",
    eventType: "alert.fired",
    deliveryMethod: "CALLBACK",
    url: "https://hooks.dev.devluminary.io/app-10/alerts",
    status: "ACTIVE",
    approvedAt: "2026-03-15T00:00:00Z",
    features: [
      {
        type: "CORS",
        enabled: true,
        config: { origins: ["*"], methods: ["*"] },
        description: "Open CORS for dev callback testing",
      },
      {
        type: "REQUEST_LOGGING",
        enabled: true,
        config: { level: "TRACE", redactHeaders: [] },
        description: "Full trace logging for alert events",
      },
    ],
  },
];

export const mockEventExposures = [
  // ── Production ──────────────────────────────────────────────────────
  {
    id: "eexp-1",
    applicationId: "app-1",
    eventSpecId: "espec-1",
    eventType: "user.created",
    publishUrl: "https://events.devluminary.io/publish/user.created",
    version: "v1.4.0",
    features: [
      {
        type: "RATE_LIMITING",
        enabled: true,
        config: { maxRpm: 5000, burstSize: 250 },
        description: "5 000 events/min publish throughput",
      },
      {
        type: "MTLS",
        enabled: true,
        config: null,
        description: "Mutual TLS required for event publishing",
      },
    ],
  },
  {
    id: "eexp-2",
    applicationId: "app-2",
    eventSpecId: "espec-2",
    eventType: "order.completed",
    publishUrl: "https://events.devluminary.io/publish/order.completed",
    version: "v2.0.0",
    features: [
      {
        type: "RATE_LIMITING",
        enabled: true,
        config: { maxRpm: 10000, burstSize: 500 },
        description: "High-throughput: 10k events/min publish limit",
      },
      {
        type: "REQUEST_LOGGING",
        enabled: true,
        config: { level: "INFO", redactHeaders: ["Authorization"] },
        description: "Event publish audit trail",
      },
      {
        type: "IP_WHITELISTING",
        enabled: true,
        config: { allowedCidrs: ["10.0.0.0/8"] },
        description: "Internal networks only for event publishing",
      },
    ],
  },

  // ── Staging ─────────────────────────────────────────────────────────
  {
    id: "eexp-3",
    applicationId: "app-7",
    eventSpecId: "espec-1",
    eventType: "user.updated",
    publishUrl: "https://events.staging.devluminary.io/publish/user.updated",
    version: "v1.4.0-rc2",
    features: [
      {
        type: "CORS",
        enabled: true,
        config: { origins: ["*"], methods: ["*"] },
        description: "Wide-open CORS for staging",
      },
      {
        type: "REQUEST_LOGGING",
        enabled: true,
        config: { level: "DEBUG", redactHeaders: [] },
        description: "Debug-level event logging",
      },
    ],
  },
];
