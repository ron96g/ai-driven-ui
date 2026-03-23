export const mockSubscriptions = [
  // ── Production ──────────────────────────────────────────────────────
  {
    id: "sub-1",
    apiSpecId: "spec-1",
    applicationId: "app-3",
    basePath: "/v1/payments",
    url: "https://api.devluminary.io/v1/payments",
    status: "ACTIVE",
    approvedAt: "2026-02-01T00:00:00Z",
    features: [
      { type: "RATE_LIMITING", enabled: true, config: { maxRpm: 500, burstSize: 20 }, description: "500 req/min per-subscription limit" },
      { type: "BASIC_AUTH", enabled: true, config: null, description: "HTTP Basic auth for payment callbacks" },
      { type: "REQUEST_LOGGING", enabled: true, config: { level: "INFO", redactHeaders: ["Authorization"] }, description: "Payment request audit logging" },
    ],
  },
  {
    id: "sub-2",
    apiSpecId: "spec-2",
    applicationId: "app-4",
    basePath: "/events/user",
    url: "https://api.devluminary.io/events/user",
    status: "ACTIVE",
    approvedAt: "2026-01-15T00:00:00Z",
    features: [
      { type: "RATE_LIMITING", enabled: true, config: { maxRpm: 2000, burstSize: 100 }, description: "2 000 req/min for event streaming" },
      { type: "RETRY_POLICY", enabled: true, config: { maxRetries: 3, backoffMs: 500 }, description: "3 retries with exponential backoff" },
    ],
  },
  {
    id: "sub-3",
    apiSpecId: "spec-4",
    applicationId: "app-1",
    basePath: "/oauth",
    url: "https://api.devluminary.io/oauth",
    status: "PENDING",
    approvedAt: null,
    features: [
      { type: "MTLS", enabled: true, config: null, description: "mTLS required for OAuth token exchange" },
      { type: "RATE_LIMITING", enabled: true, config: { maxRpm: 100, burstSize: 10 }, description: "Low rate limit while pending" },
    ],
  },

  // ── Staging ─────────────────────────────────────────────────────────
  {
    id: "sub-4",
    apiSpecId: "spec-1",
    applicationId: "app-7",
    basePath: "/v1/payments",
    url: "https://api.staging.devluminary.io/v1/payments",
    status: "ACTIVE",
    approvedAt: "2026-03-01T00:00:00Z",
    features: [
      { type: "RATE_LIMITING", enabled: true, config: { maxRpm: 200, burstSize: 10 }, description: "Staging: 200 req/min limit" },
      { type: "REQUEST_LOGGING", enabled: true, config: { level: "DEBUG", redactHeaders: [] }, description: "Verbose logging for staging tests" },
    ],
  },

  // ── Development ─────────────────────────────────────────────────────
  {
    id: "sub-5",
    apiSpecId: "spec-3",
    applicationId: "app-10",
    basePath: "/graphql/inventory",
    url: "https://api.dev.devluminary.io/graphql/inventory",
    status: "PENDING",
    approvedAt: null,
    features: [
      { type: "CORS", enabled: true, config: { origins: ["*"], methods: ["*"] }, description: "Open CORS for dev GraphQL playground" },
      { type: "REQUEST_LOGGING", enabled: true, config: { level: "TRACE", redactHeaders: [] }, description: "Full trace logging" },
    ],
  },
];

export const mockExposures = [
  // ── Production ──────────────────────────────────────────────────────
  {
    id: "exp-1",
    applicationId: "app-1",
    apiSpecId: "spec-3",
    basePath: "/graphql/inventory",
    version: "v2.1.0",
    features: [
      { type: "CORS", enabled: true, config: { origins: ["https://app.devluminary.io", "https://admin.devluminary.io"], methods: ["GET", "POST"] }, description: "Restricted CORS for production apps" },
      { type: "CACHING", enabled: true, config: { ttlSeconds: 120, strategy: "stale-while-revalidate" }, description: "2-min SWR cache for GraphQL queries" },
      { type: "RATE_LIMITING", enabled: true, config: { maxRpm: 3000, burstSize: 150 }, description: "3 000 req/min exposure limit" },
    ],
  },
  {
    id: "exp-2",
    applicationId: "app-2",
    apiSpecId: "spec-4",
    basePath: "/oauth",
    version: "v4.0.0",
    features: [
      { type: "MTLS", enabled: true, config: null, description: "Mutual TLS for OAuth endpoint" },
      { type: "IP_WHITELISTING", enabled: true, config: { allowedCidrs: ["10.0.0.0/8"] }, description: "Internal networks only" },
      { type: "RATE_LIMITING", enabled: true, config: { maxRpm: 10000, burstSize: 500 }, description: "High-throughput OAuth exposure" },
      { type: "REQUEST_LOGGING", enabled: true, config: { level: "INFO", redactHeaders: ["Authorization", "Cookie"] }, description: "OAuth request audit trail" },
    ],
  },

  // ── Staging ─────────────────────────────────────────────────────────
  {
    id: "exp-3",
    applicationId: "app-7",
    apiSpecId: "spec-4",
    basePath: "/oauth",
    version: "v4.0.0-rc1",
    features: [
      { type: "CORS", enabled: true, config: { origins: ["*"], methods: ["*"] }, description: "Wide-open CORS for staging" },
      { type: "REQUEST_LOGGING", enabled: true, config: { level: "DEBUG", redactHeaders: [] }, description: "Debug-level OAuth logging" },
    ],
  },
];
