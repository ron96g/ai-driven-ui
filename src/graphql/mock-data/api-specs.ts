export const mockApiSpecs = [
  {
    id: "spec-1",
    name: "Core Payments REST",
    description:
      "Unified payment processing API supporting card, ACH, and digital wallets. PCI-DSS compliant with real-time fraud detection.",
    version: "v3.2.1",
    status: "STABLE",
    maintainedBy: "Core Platform",
    tags: ["payments", "pci-dss", "fintech"],
    updatedAt: "2026-03-15T00:00:00Z",
    featured: true,
    endpoints: [
      {
        id: "ep-1",
        method: "POST",
        path: "/v1/payments",
        summary: "Create a Payment",
        description:
          "Initiates a new payment transaction. Supports card, ACH, and digital wallet payment methods with built-in fraud detection and PCI-DSS compliance.",
        authentication: "Bearer Token",
        parameters: [
          {
            name: "Idempotency-Key",
            type: "string",
            required: true,
            description:
              "A unique key to safely retry requests without double-charging.",
          },
          {
            name: "X-API-Version",
            type: "string",
            required: false,
            description:
              'Override the API version for this request. Defaults to "2024-01".',
          },
        ],
        requestBody: JSON.stringify(
          {
            amount: 5000,
            currency: "usd",
            payment_method: "pm_card_visa",
            description: "Subscription payment for Pro plan",
            metadata: { customer_id: "cus_Abc123", order_id: "ord_xyz789" },
          },
          null,
          2
        ),
        responses: [
          {
            statusCode: 200,
            label: "OK",
            description: "Payment created successfully.",
            body: JSON.stringify(
              {
                id: "pay_3NqFkLKZ2eZvKYlo2",
                object: "payment",
                amount: 5000,
                currency: "usd",
                status: "succeeded",
                created: 1718000000,
              },
              null,
              2
            ),
          },
          {
            statusCode: 400,
            label: "Bad Request",
            description:
              "Invalid request parameters. Check the error message for details.",
            body: null,
          },
          {
            statusCode: 401,
            label: "Unauthorized",
            description: "Invalid or missing API key.",
            body: null,
          },
        ],
      },
      {
        id: "ep-2",
        method: "GET",
        path: "/v1/payments/{id}",
        summary: "Retrieve a Payment",
        description: "Retrieves the details of an existing payment.",
        authentication: "Bearer Token",
        parameters: [
          {
            name: "id",
            type: "string",
            required: true,
            description: "The payment ID.",
          },
        ],
        requestBody: null,
        responses: [
          {
            statusCode: 200,
            label: "OK",
            description: "Payment retrieved successfully.",
            body: null,
          },
          {
            statusCode: 404,
            label: "Not Found",
            description: "Payment not found.",
            body: null,
          },
        ],
      },
      {
        id: "ep-3",
        method: "POST",
        path: "/v1/payments/{id}/refund",
        summary: "Refund a Payment",
        description: "Issues a full or partial refund for a payment.",
        authentication: "Bearer Token",
        parameters: [
          {
            name: "id",
            type: "string",
            required: true,
            description: "The payment ID to refund.",
          },
        ],
        requestBody: JSON.stringify({ amount: 2500, reason: "customer_request" }, null, 2),
        responses: [
          {
            statusCode: 200,
            label: "OK",
            description: "Refund issued successfully.",
            body: null,
          },
        ],
      },
    ],
  },
  {
    id: "spec-2",
    name: "User Lifecycle Events",
    description:
      "AsyncAPI event stream for user registration, updates, and deletion events across all services.",
    version: "v1.4.0",
    status: "STABLE",
    maintainedBy: "Merchant Exp",
    tags: ["events", "async", "users", "kafka"],
    updatedAt: "2026-03-10T00:00:00Z",
    featured: false,
    endpoints: [
      {
        id: "ep-4",
        method: "POST",
        path: "/events/user.created",
        summary: "User Created Event",
        description: "Published when a new user account is registered.",
        authentication: "mTLS",
        parameters: [],
        requestBody: JSON.stringify({ userId: "u_123", email: "user@example.com", createdAt: "2026-03-01T12:00:00Z" }, null, 2),
        responses: [],
      },
    ],
  },
  {
    id: "spec-3",
    name: "Inventory GraphQL",
    description:
      "GraphQL API for real-time inventory management, stock queries, and warehouse operations.",
    version: "v2.1.0",
    status: "STABLE",
    maintainedBy: "Core Platform",
    tags: ["inventory", "graphql", "real-time"],
    updatedAt: "2026-02-28T00:00:00Z",
    featured: false,
    endpoints: [
      {
        id: "ep-5",
        method: "POST",
        path: "/graphql",
        summary: "GraphQL Endpoint",
        description: "Unified GraphQL endpoint for all inventory operations.",
        authentication: "Bearer Token",
        parameters: [],
        requestBody: JSON.stringify({ query: "{ inventory(sku: \"ABC-123\") { stock location } }" }, null, 2),
        responses: [
          {
            statusCode: 200,
            label: "OK",
            description: "GraphQL response.",
            body: JSON.stringify({ data: { inventory: { stock: 142, location: "WH-A" } } }, null, 2),
          },
        ],
      },
    ],
  },
  {
    id: "spec-4",
    name: "IAM Identity Provider",
    description:
      "OAuth 2.0 / OIDC compliant identity and access management API for authentication and authorisation.",
    version: "v4.0.0",
    status: "STABLE",
    maintainedBy: "Cloud Infra",
    tags: ["auth", "oauth2", "oidc", "security"],
    updatedAt: "2026-03-01T00:00:00Z",
    featured: false,
    endpoints: [
      {
        id: "ep-6",
        method: "POST",
        path: "/oauth/token",
        summary: "Token Exchange",
        description: "Exchange credentials for an access token.",
        authentication: "Client Credentials",
        parameters: [],
        requestBody: JSON.stringify({ grant_type: "client_credentials", client_id: "app_xyz", client_secret: "secret" }, null, 2),
        responses: [
          {
            statusCode: 200,
            label: "OK",
            description: "Access token issued.",
            body: JSON.stringify({ access_token: "eyJ...", token_type: "Bearer", expires_in: 3600 }, null, 2),
          },
        ],
      },
    ],
  },
  {
    id: "spec-5",
    name: "Legacy Email Dispatch",
    description:
      "SMTP-based email dispatch service. Deprecated in favour of the Notifications Event Bus.",
    version: "v0.9.2",
    status: "DEPRECATED",
    maintainedBy: "Mobile Core",
    tags: ["email", "smtp", "legacy", "deprecated"],
    updatedAt: "2025-10-01T00:00:00Z",
    featured: false,
    endpoints: [
      {
        id: "ep-7",
        method: "POST",
        path: "/send",
        summary: "Send Email",
        description: "Sends a transactional email. Use the Notifications Event Bus instead.",
        authentication: "API Key",
        parameters: [],
        requestBody: JSON.stringify({ to: "user@example.com", subject: "Hello", body: "Message body" }, null, 2),
        responses: [
          {
            statusCode: 200,
            label: "OK",
            description: "Email queued for dispatch.",
            body: null,
          },
        ],
      },
    ],
  },
];
