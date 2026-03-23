"use client";

import { use, useState, useEffect } from "react";
import { useQuery } from "@apollo/client/react";
import { toast } from "sonner";
import { GET_API_SPEC } from "@/graphql/queries/catalogue";
import { Modal, ErrorState } from "@/components/ui";
import Link from "next/link";
import { methodColor } from "@/lib/utils";
import { generateSnippet, CODE_LANGUAGES, type CodeLanguage } from "@/lib/codegen";

const STATUS_COLORS: Record<string, string> = {
  STABLE: "text-[#006b1b] bg-[#006b1b]/10",
  BETA: "text-amber-700 bg-amber-100",
  DEPRECATED: "text-[#ba1a1a] bg-[#ba1a1a]/10",
};

interface Parameter {
  name: string;
  type: string;
  required: boolean;
  description: string;
}

interface ApiResponse {
  statusCode: number;
  label: string;
  description: string;
  body: string | null;
}

interface Endpoint {
  id: string;
  method: string;
  path: string;
  summary: string;
  description: string;
  authentication: string;
  parameters: Parameter[];
  requestBody: string | null;
  responses: ApiResponse[];
}

interface ExposureInfo {
  id: string;
  basePath: string;
  version: string;
  application: {
    id: string;
    name: string;
    environment: { id: string; name: string; color: string };
    team: { id: string; name: string };
  };
}

interface ApiSpec {
  id: string;
  name: string;
  description: string;
  version: string;
  status: string;
  maintainedBy: string;
  tags: string[];
  endpoints: Endpoint[];
  exposures: ExposureInfo[];
}

function ResponseAccordion({ response }: { response: ApiResponse }) {
  const [open, setOpen] = useState(response.statusCode < 300);

  const statusClass =
    response.statusCode < 300
      ? "text-[#006b1b] bg-[#006b1b]/10"
      : response.statusCode < 500
      ? "text-amber-700 bg-amber-100"
      : "text-[#ba1a1a] bg-[#ba1a1a]/10";

  return (
    <div className="rounded-2xl overflow-hidden" style={{ border: "1px solid var(--dl-bg-tinted-hover)" }}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-3 hover:bg-[var(--dl-bg-tinted)] transition-colors"
        style={{ backgroundColor: "var(--dl-bg)" }}
      >
        <div className="flex items-center gap-3">
          <span className={`text-xs font-black px-2.5 py-1 rounded-lg ${statusClass}`}>
            {response.statusCode}
          </span>
          <span className="text-sm font-semibold" style={{ color: "var(--dl-text)" }}>{response.label}</span>
        </div>
        <span className="material-symbols-outlined text-[18px]" style={{ color: "var(--dl-text-secondary)" }}>
          {open ? "expand_less" : "expand_more"}
        </span>
      </button>
      {open && (
        <div className="px-5 py-4" style={{ backgroundColor: "var(--dl-bg-elevated)", borderTop: "1px solid var(--dl-bg-tinted-hover)" }}>
          <p className="text-sm mb-3" style={{ color: "var(--dl-text-secondary)" }}>{response.description}</p>
          {response.body && (
            <div className="bg-[#1e1e2e] rounded-xl p-4 overflow-x-auto">
              <pre className="text-xs text-[#cdd6f4] font-mono whitespace-pre-wrap">
                {response.body}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Simulated sandbox response for Try It Out
function buildMockResponse(endpoint: Endpoint): string {
  const success = endpoint.responses.find((r) => r.statusCode < 300);
  if (success?.body) return success.body;
  return JSON.stringify({ status: "ok", message: "Sandbox request completed" }, null, 2);
}

export default function ApiSpecPage({
  params,
}: {
  params: Promise<{ specId: string }>;
}) {
  const { specId } = use(params);
  const [activeEndpoint, setActiveEndpoint] = useState<string | null>(null);
  const [curlCopied, setCurlCopied] = useState(false);
  const [requestBodyTab, setRequestBodyTab] = useState<"schema" | "example">("example");
  const [codeLang, setCodeLang] = useState<CodeLanguage>("curl");

  // Try It Out state
  const [secretKey, setSecretKey] = useState("");
  const [paramValues, setParamValues] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [mockResponse, setMockResponse] = useState<string | null>(null);

  // Support / Feedback / Contact modals
  const [supportOpen, setSupportOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackText, setFeedbackText] = useState("");
  const [supportText, setSupportText] = useState("");
  const [contactOpen, setContactOpen] = useState(false);
  const [contactSubject, setContactSubject] = useState("");
  const [contactMessage, setContactMessage] = useState("");

  const { data, loading, error, refetch } = useQuery<{ apiSpec: ApiSpec }>(GET_API_SPEC, {
    variables: { id: specId },
  });

  useEffect(() => {
    const endpoints = data?.apiSpec?.endpoints;
    if (endpoints && endpoints.length > 0 && endpoints[0]?.id) {
      setActiveEndpoint(endpoints[0].id);
      setMockResponse(null);
      setParamValues({});
    }
  }, [data]);

  // Reset response when endpoint changes
  useEffect(() => {
    setMockResponse(null);
  }, [activeEndpoint]);

  if (error) {
    return <ErrorState message={error.message} onRetry={() => refetch()} />;
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-8 py-12 animate-pulse">
        <div className="h-10 rounded-2xl w-64 mb-8" style={{ backgroundColor: "var(--dl-bg-tinted)" }} />
        <div className="h-96 rounded-3xl" style={{ backgroundColor: "var(--dl-bg-tinted)" }} />
      </div>
    );
  }

  const spec = data?.apiSpec as ApiSpec | undefined;
  if (!spec) return <div className="max-w-7xl mx-auto px-8 py-12" style={{ color: "var(--dl-text-secondary)" }}>API spec not found.</div>;

  const endpoints: Endpoint[] = spec.endpoints ?? [];
  const endpoint: Endpoint | undefined = endpoints.find((e) => e.id === activeEndpoint) ?? endpoints[0];

  const codeSnippet = endpoint
    ? generateSnippet(codeLang, {
        method: endpoint.method,
        path: endpoint.path,
        requestBody: endpoint.requestBody || undefined,
      })
    : "";

  const handleCopySnippet = () => {
    navigator.clipboard.writeText(codeSnippet);
    setCurlCopied(true);
    setTimeout(() => setCurlCopied(false), 2000);
  };

  const handleSendRequest = () => {
    if (!endpoint) return;
    setSending(true);
    setMockResponse(null);
    // Simulate network delay
    setTimeout(() => {
      setSending(false);
      setMockResponse(buildMockResponse(endpoint));
      toast.success("Sandbox request successful (200 OK)");
    }, 1200);
  };

  const handleSubmitSupport = (e: React.FormEvent) => {
    e.preventDefault();
    setSupportOpen(false);
    setSupportText("");
    toast.success("Support ticket submitted. We'll be in touch within 24h.");
  };

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackOpen(false);
    setFeedbackText("");
    toast.success("Thanks for your feedback!");
  };

  const contactTeamName = spec?.exposures?.[0]?.application?.team?.name ?? spec?.maintainedBy ?? "the team";

  const handleSubmitContact = (e: React.FormEvent) => {
    e.preventDefault();
    setContactOpen(false);
    setContactSubject("");
    setContactMessage("");
    toast.success(`Message sent to ${contactTeamName}`);
  };

  return (
    <>
      {/* Support modal */}
      <Modal open={supportOpen} onClose={() => setSupportOpen(false)} title="Contact Support" size="sm">
        <form onSubmit={handleSubmitSupport} className="space-y-4">
          <p className="text-sm" style={{ color: "var(--dl-text-secondary)" }}>
            Describe your issue and our API support team will get back to you within 24 hours.
          </p>
          <textarea
            required
            rows={5}
            value={supportText}
            onChange={(e) => setSupportText(e.target.value)}
            placeholder="Describe your issue..."
            className="w-full px-4 py-2.5 rounded-xl text-sm outline-none focus:border-[var(--dl-accent)] transition-colors resize-none"
            style={{ border: "1px solid var(--dl-border)", color: "var(--dl-text)", backgroundColor: "var(--dl-bg)" }}
          />
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setSupportOpen(false)}
              className="px-5 py-2 rounded-xl text-sm font-semibold hover:bg-[var(--dl-bg-tinted)] transition-colors"
              style={{ color: "var(--dl-text-secondary)", border: "1px solid var(--dl-border)" }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-bold text-white hover:scale-[1.02] transition-all shadow-md"
              style={{ background: "linear-gradient(to bottom right, var(--dl-accent-dark), var(--dl-accent))" }}
            >
              Submit Ticket
            </button>
          </div>
        </form>
      </Modal>

      {/* Feedback modal */}
      <Modal open={feedbackOpen} onClose={() => setFeedbackOpen(false)} title="Leave Feedback" size="sm">
        <form onSubmit={handleSubmitFeedback} className="space-y-4">
          <p className="text-sm" style={{ color: "var(--dl-text-secondary)" }}>
            Help us improve this API&apos;s documentation by sharing your experience.
          </p>
          <textarea
            required
            rows={5}
            value={feedbackText}
            onChange={(e) => setFeedbackText(e.target.value)}
            placeholder="Your feedback..."
            className="w-full px-4 py-2.5 rounded-xl text-sm outline-none focus:border-[var(--dl-accent)] transition-colors resize-none"
            style={{ border: "1px solid var(--dl-border)", color: "var(--dl-text)", backgroundColor: "var(--dl-bg)" }}
          />
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setFeedbackOpen(false)}
              className="px-5 py-2 rounded-xl text-sm font-semibold hover:bg-[var(--dl-bg-tinted)] transition-colors"
              style={{ color: "var(--dl-text-secondary)", border: "1px solid var(--dl-border)" }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-bold text-white hover:scale-[1.02] transition-all shadow-md"
              style={{ background: "linear-gradient(to bottom right, var(--dl-accent-dark), var(--dl-accent))" }}
            >
              Send Feedback
            </button>
          </div>
        </form>
      </Modal>

      {/* Contact Team modal */}
      <Modal open={contactOpen} onClose={() => setContactOpen(false)} title={`Contact ${contactTeamName}`} size="sm">
        <form onSubmit={handleSubmitContact} className="space-y-4">
          <p className="text-sm" style={{ color: "var(--dl-text-secondary)" }}>
            Send a message to the {contactTeamName} team about this API.
          </p>
          <div>
            <label className="text-xs font-bold uppercase tracking-wider block mb-1.5" style={{ color: "var(--dl-text-secondary)" }}>
              Subject
            </label>
            <input
              required
              type="text"
              value={contactSubject}
              onChange={(e) => setContactSubject(e.target.value)}
              placeholder="e.g. Question about authentication"
              className="w-full px-4 py-2.5 rounded-xl text-sm outline-none focus:border-[var(--dl-accent)] transition-colors"
              style={{ border: "1px solid var(--dl-border)", color: "var(--dl-text)", backgroundColor: "var(--dl-bg)" }}
            />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-wider block mb-1.5" style={{ color: "var(--dl-text-secondary)" }}>
              Message
            </label>
            <textarea
              required
              rows={4}
              value={contactMessage}
              onChange={(e) => setContactMessage(e.target.value)}
              placeholder="Your message..."
              className="w-full px-4 py-2.5 rounded-xl text-sm outline-none focus:border-[var(--dl-accent)] transition-colors resize-none"
              style={{ border: "1px solid var(--dl-border)", color: "var(--dl-text)", backgroundColor: "var(--dl-bg)" }}
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setContactOpen(false)}
              className="px-5 py-2 rounded-xl text-sm font-semibold hover:bg-[var(--dl-bg-tinted)] transition-colors"
              style={{ color: "var(--dl-text-secondary)", border: "1px solid var(--dl-border)" }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-bold text-white hover:scale-[1.02] transition-all shadow-md"
              style={{ background: "linear-gradient(to bottom right, var(--dl-accent-dark), var(--dl-accent))" }}
            >
              Send Message
            </button>
          </div>
        </form>
      </Modal>

      <div className="flex max-w-[1600px] mx-auto">
        {/* API Reference Sidebar */}
        <aside className="w-72 flex-shrink-0 h-[calc(100vh-4rem)] sticky top-16 overflow-y-auto p-6" style={{ borderRight: "1px solid var(--dl-border)", backgroundColor: "var(--dl-bg-elevated)" }}>
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-1">
              <span className="material-symbols-outlined text-xl" style={{ color: "var(--dl-accent)" }}>api</span>
              <h2
                className="font-black text-sm"
                style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
              >
                {spec.name}
              </h2>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-xs font-mono px-2 py-0.5 rounded" style={{ color: "var(--dl-accent-dark)", backgroundColor: "var(--dl-bg-tinted)" }}>
                {spec.version}
              </span>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${STATUS_COLORS[spec.status] ?? ""}`}>
                {spec.status}
              </span>
            </div>
          </div>

          {/* Availability */}
          <div className="mb-6">
            <p className="text-[10px] font-black uppercase tracking-widest mb-3" style={{ color: "var(--dl-text-secondary)" }}>
              Availability
            </p>
            {spec.exposures.length > 0 ? (
              <div className="space-y-2.5">
                {spec.exposures.map((exp) => (
                  <div key={exp.id} className="flex items-start gap-2.5">
                    <span
                      className="mt-1 h-2.5 w-2.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: exp.application.environment.color }}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold" style={{ color: "var(--dl-text)" }}>
                        {exp.application.environment.name}
                      </p>
                      <p className="text-[11px] truncate" style={{ color: "var(--dl-text-secondary)" }}>
                        {exp.application.name}
                      </p>
                      <span
                        className="text-[10px] font-mono px-1.5 py-0.5 rounded mt-0.5 inline-block"
                        style={{ color: "var(--dl-accent-dark)", backgroundColor: "var(--dl-bg-tinted)" }}
                      >
                        {exp.version}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-2 px-1">
                <span className="material-symbols-outlined text-[16px]" style={{ color: "var(--dl-text-secondary)", opacity: 0.5 }}>cloud_off</span>
                <p className="text-xs" style={{ color: "var(--dl-text-secondary)", opacity: 0.6 }}>Not currently exposed</p>
              </div>
            )}
          </div>

          <nav className="space-y-1">
            <p className="text-[10px] font-black uppercase tracking-widest px-3 py-2" style={{ color: "var(--dl-text-secondary)" }}>
              Getting Started
            </p>
            {["Introduction", "Authentication"].map((item) => (
              <button
                key={item}
                onClick={() => toast.info(`${item} section coming soon`)}
                className="w-full text-left px-3 py-2 text-sm hover:text-[var(--dl-accent)] hover:bg-[var(--dl-bg-tinted)] rounded-xl transition-colors font-medium"
                style={{ color: "var(--dl-text-secondary)" }}
              >
                {item}
              </button>
            ))}

            <p className="text-[10px] font-black uppercase tracking-widest px-3 py-2 mt-4" style={{ color: "var(--dl-text-secondary)" }}>
              Endpoints
            </p>
            {endpoints.map((ep) => (
              <button
                key={ep.id}
                onClick={() => setActiveEndpoint(ep.id ?? null)}
                className={`w-full text-left px-3 py-2 text-sm rounded-xl transition-colors font-medium flex items-center gap-2`}
                style={
                  activeEndpoint === ep.id
                    ? { backgroundColor: "var(--dl-bg-tinted)", color: "var(--dl-accent)" }
                    : { color: "var(--dl-text-secondary)" }
                }
                onMouseEnter={(e) => {
                  if (activeEndpoint !== ep.id) {
                    e.currentTarget.style.color = "var(--dl-accent)";
                    e.currentTarget.style.backgroundColor = "var(--dl-bg-tinted)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (activeEndpoint !== ep.id) {
                    e.currentTarget.style.color = "var(--dl-text-secondary)";
                    e.currentTarget.style.backgroundColor = "";
                  }
                }}
              >
                <span
                  className={`text-[9px] font-black px-1.5 py-0.5 rounded font-mono ${methodColor(ep.method ?? "")}`}
                >
                  {ep.method}
                </span>
                <span className="truncate text-xs">{ep.summary}</span>
              </button>
            ))}

            <p className="text-[10px] font-black uppercase tracking-widest px-3 py-2 mt-4" style={{ color: "var(--dl-text-secondary)" }}>
              Resources
            </p>
            {["Rate Limits", "Webhooks", "SDKs"].map((r) => (
              <button
                key={r}
                onClick={() => toast.info(`${r} section coming soon`)}
                className="w-full text-left px-3 py-2 text-sm hover:text-[var(--dl-accent)] hover:bg-[var(--dl-bg-tinted)] rounded-xl transition-colors font-medium"
                style={{ color: "var(--dl-text-secondary)" }}
              >
                {r}
              </button>
            ))}
          </nav>

          <div className="mt-6 pt-6 space-y-2" style={{ borderTop: "1px solid var(--dl-bg-tinted-hover)" }}>
            <button
              onClick={() => setContactOpen(true)}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-colors hover:bg-[var(--dl-bg-tinted)]"
              style={{ color: "var(--dl-accent)", border: "1px solid var(--dl-accent)" }}
            >
              <span className="material-symbols-outlined text-[16px]">mail</span>
              Contact {contactTeamName}
            </button>
            <button
              onClick={() => setSupportOpen(true)}
              className="w-full text-left px-3 py-2 text-xs hover:text-[var(--dl-accent)] flex items-center gap-2 transition-colors"
              style={{ color: "var(--dl-text-secondary)" }}
            >
              <span className="material-symbols-outlined text-[16px]">support_agent</span>
              Support
            </button>
            <button
              onClick={() => setFeedbackOpen(true)}
              className="w-full text-left px-3 py-2 text-xs hover:text-[var(--dl-accent)] flex items-center gap-2 transition-colors"
              style={{ color: "var(--dl-text-secondary)" }}
            >
              <span className="material-symbols-outlined text-[16px]">feedback</span>
              Feedback
            </button>
          </div>
        </aside>

        {/* Main content */}
        <div className="flex-1 grid xl:grid-cols-12 gap-0">
          {/* Center: docs */}
          <div className="xl:col-span-7 px-10 py-12 overflow-y-auto">
            {/* Breadcrumbs */}
            <nav className="flex items-center gap-2 text-sm mb-8" style={{ color: "var(--dl-text-secondary)" }}>
              <Link href="/catalogue" className="hover:text-[var(--dl-accent)] transition-colors">
                Catalogue
              </Link>
              <span className="material-symbols-outlined text-[14px]">chevron_right</span>
              <span className="hover:text-[var(--dl-accent)] cursor-pointer">{spec.name}</span>
              <span className="material-symbols-outlined text-[14px]">chevron_right</span>
              <span className="font-semibold" style={{ color: "var(--dl-text)" }}>Endpoints</span>
            </nav>

            {endpoint && (
              <>
                {/* Endpoint badge */}
                <div className="flex items-center gap-3 mb-6">
                  <span
                    className={`text-xs font-black px-3 py-1.5 rounded-lg font-mono ${methodColor(endpoint.method ?? "")}`}
                  >
                    {endpoint.method}
                  </span>
                  <code className="text-sm font-mono font-semibold px-4 py-1.5 rounded-xl" style={{ color: "var(--dl-text)", backgroundColor: "var(--dl-bg-tinted)" }}>
                    {endpoint.path}
                  </code>
                </div>

                <h1
                  className="text-3xl font-black tracking-tight mb-3"
                  style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
                >
                  {endpoint.summary}
                </h1>
                <p className="font-medium leading-relaxed mb-8" style={{ color: "var(--dl-text-secondary)" }}>
                  {endpoint.description}
                </p>

                {/* Authentication */}
                <div className="pl-5 py-3 rounded-r-2xl mb-8" style={{ borderLeft: "4px solid var(--dl-accent)", backgroundColor: "var(--dl-bg-tinted)" }}>
                  <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: "var(--dl-accent)" }}>
                    Authentication
                  </p>
                  <p className="text-sm font-semibold" style={{ color: "var(--dl-text)" }}>{endpoint.authentication}</p>
                  <p className="text-xs mt-1" style={{ color: "var(--dl-text-secondary)" }}>
                    Pass your secret key in the <code className="font-mono px-1 rounded" style={{ backgroundColor: "var(--dl-bg-elevated)" }}>Authorization</code> header.
                  </p>
                </div>

                {/* Parameters */}
                {(endpoint.parameters ?? []).length > 0 && (
                  <div className="mb-8">
                    <h2
                      className="text-base font-black mb-4"
                      style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
                    >
                      Header Parameters
                    </h2>
                    <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: "var(--dl-bg-elevated)", border: "1px solid var(--dl-bg-tinted-hover)" }}>
                      <table className="w-full text-sm">
                        <thead>
                          <tr style={{ borderBottom: "1px solid var(--dl-bg-tinted-hover)", backgroundColor: "var(--dl-bg)" }}>
                            <th className="text-left px-5 py-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>Name</th>
                            <th className="text-left px-5 py-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>Type</th>
                            <th className="text-left px-5 py-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>Required</th>
                            <th className="text-left px-5 py-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>Description</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(endpoint.parameters ?? []).map((param, idx) => (
                            <tr
                              key={param.name}
                              style={idx < (endpoint.parameters ?? []).length - 1 ? { borderBottom: "1px solid var(--dl-bg-tinted-hover)" } : undefined}
                            >
                              <td className="px-5 py-3 font-mono text-xs font-semibold" style={{ color: "var(--dl-accent-dark)" }}>
                                {param.name}
                              </td>
                              <td className="px-5 py-3 text-xs" style={{ color: "var(--dl-text-secondary)" }}>{param.type}</td>
                              <td className="px-5 py-3">
                                <span
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                    param.required
                                      ? "bg-[#b5005b]/10 text-[#b5005b]"
                                      : "bg-[#f9dbe1] text-[#5b3f46]"
                                  }`}
                                >
                                  {param.required ? "Required" : "Optional"}
                                </span>
                              </td>
                              <td className="px-5 py-3 text-xs" style={{ color: "var(--dl-text-secondary)" }}>{param.description}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Request body */}
                {endpoint.requestBody && (
                  <div className="mb-8">
                    <h2
                      className="text-base font-black mb-4"
                      style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
                    >
                      Request Body
                    </h2>
                    <div className="bg-[#1e1e2e] rounded-2xl overflow-hidden">
                      <div className="flex gap-2 px-4 py-3 border-b border-white/10">
                        {(["example", "schema"] as const).map((tab) => (
                          <button
                            key={tab}
                            onClick={() => setRequestBodyTab(tab)}
                            className={`text-xs font-semibold px-3 py-1 rounded-lg transition-colors capitalize ${
                              requestBodyTab === tab
                                ? "bg-white/20 text-white"
                                : "text-white/40 hover:text-white/70"
                            }`}
                          >
                            {tab}
                          </button>
                        ))}
                      </div>
                      <div className="p-5 overflow-x-auto">
                        <pre className="text-xs text-[#cdd6f4] font-mono whitespace-pre-wrap">
                          {endpoint.requestBody}
                        </pre>
                      </div>
                    </div>
                  </div>
                )}

                {/* Responses */}
                <div>
                  <h2
                    className="text-base font-black mb-4"
                    style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
                  >
                    Responses
                  </h2>
                  <div className="space-y-3">
                    {(endpoint.responses ?? []).map((resp) => (
                      <ResponseAccordion key={resp.statusCode} response={resp as ApiResponse} />
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Right: Try It Out */}
          <div className="xl:col-span-5 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto bg-[#1e1e2e] px-8 py-10">
            {/* Terminal chrome */}
            <div className="flex gap-2 mb-6">
              <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
              <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
              <span className="h-3 w-3 rounded-full bg-[#28c840]" />
            </div>

            <h3
              className="text-white font-black text-lg mb-6"
              style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif" }}
            >
              Try It Out
            </h3>

            {/* Code snippet tabs */}
            <div className="mb-6">
              <div className="flex items-center gap-1 mb-3">
                {CODE_LANGUAGES.map((lang) => (
                  <button
                    key={lang.id}
                    onClick={() => { setCodeLang(lang.id); setCurlCopied(false); }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors"
                    style={{
                      backgroundColor: codeLang === lang.id ? "rgba(255,255,255,0.15)" : "transparent",
                      color: codeLang === lang.id ? "#ffffff" : "rgba(255,255,255,0.45)",
                    }}
                  >
                    <span className="material-symbols-outlined text-[14px]">{lang.icon}</span>
                    {lang.label}
                  </button>
                ))}
              </div>
              <div className="bg-black/30 rounded-2xl p-4 relative">
                <pre className="text-[11px] text-[#cdd6f4] font-mono whitespace-pre-wrap leading-relaxed">
                  {codeSnippet}
                </pre>
                <button
                  onClick={handleCopySnippet}
                  className="absolute top-3 right-3 p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                  aria-label="Copy code snippet"
                >
                  <span className="material-symbols-outlined text-white text-[16px]">
                    {curlCopied ? "check" : "content_copy"}
                  </span>
                </button>
              </div>
            </div>

            {/* Interactive inputs */}
            <div className="space-y-4 mb-6">
              <div>
                <label className="text-xs font-bold text-white/60 uppercase tracking-widest mb-1.5 block">
                  Secret Key
                </label>
                <input
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-2.5 text-sm text-white font-mono placeholder:text-white/30 outline-none focus:border-[#ffb1c6]/60 transition-colors"
                  placeholder="sk_live_••••••••••••••••"
                  type="password"
                  value={secretKey}
                  onChange={(e) => setSecretKey(e.target.value)}
                />
              </div>
              {(endpoint?.parameters ?? []).map((param) => (
                <div key={param.name}>
                  <label className="text-xs font-bold text-white/60 uppercase tracking-widest mb-1.5 block">
                    {param.name}
                    {param.required && <span className="text-[#ffb1c6] ml-1">*</span>}
                  </label>
                  <input
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/30 outline-none focus:border-[#ffb1c6]/60 transition-colors"
                    placeholder={param.type}
                    value={paramValues[param.name] ?? ""}
                    onChange={(e) =>
                      setParamValues((prev) => ({ ...prev, [param.name]: e.target.value }))
                    }
                  />
                </div>
              ))}
            </div>

            {/* Send button */}
            <button
              onClick={handleSendRequest}
              disabled={sending}
              className="w-full py-3 bg-gradient-to-br from-[#b5005b] to-[#e20074] text-white font-bold rounded-xl hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-[#b5005b]/30 mb-4 flex items-center justify-center gap-2 disabled:opacity-70 disabled:scale-100"
            >
              {sending ? (
                <>
                  <span className="material-symbols-outlined text-[18px] animate-spin">progress_activity</span>
                  Sending…
                </>
              ) : (
                "Send Request"
              )}
            </button>

            {/* Mock response output */}
            {mockResponse && (
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="h-2 w-2 rounded-full bg-[#28c840]" />
                  <p className="text-xs font-bold text-[#28c840] uppercase tracking-widest">
                    200 OK — Sandbox Response
                  </p>
                </div>
                <div className="bg-black/40 rounded-2xl p-4 overflow-x-auto border border-white/10">
                  <pre className="text-[11px] text-[#a6e3a1] font-mono whitespace-pre-wrap leading-relaxed">
                    {mockResponse}
                  </pre>
                </div>
              </div>
            )}

            {/* Sandbox notice */}
            <div className="flex items-center gap-2 bg-white/5 rounded-xl p-3">
              <span className="material-symbols-outlined text-[#ffb1c6] text-[16px]">science</span>
              <p className="text-xs text-white/50">
                Requests use sandbox credentials — no real charges will occur.
              </p>
            </div>

            {/* API Metrics card */}
            <div className="mt-6 bg-white/5 rounded-2xl p-5 border border-white/10">
              <p className="text-xs font-bold text-white/60 uppercase tracking-widest mb-3">
                API Metrics
              </p>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "Uptime", value: "99.98%" },
                  { label: "Avg Latency", value: "38ms" },
                  { label: "Req / day", value: "2.4M" },
                  { label: "Error Rate", value: "0.02%" },
                ].map((m) => (
                  <div key={m.label}>
                    <p className="text-[10px] text-white/40 uppercase tracking-wider">{m.label}</p>
                    <p
                      className="text-lg font-black text-white"
                      style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif" }}
                    >
                      {m.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
