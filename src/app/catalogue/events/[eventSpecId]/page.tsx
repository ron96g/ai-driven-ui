"use client";

import { use, useState, useEffect } from "react";
import { useQuery } from "@apollo/client/react";
import { toast } from "sonner";
import { GET_EVENT_SPEC } from "@/graphql/queries/events";
import { Modal, ErrorState } from "@/components/ui";
import Link from "next/link";

const STATUS_COLORS: Record<string, string> = {
  STABLE: "text-[#006b1b] bg-[#006b1b]/10",
  BETA: "text-amber-700 bg-amber-100",
  DEPRECATED: "text-[#ba1a1a] bg-[#ba1a1a]/10",
};

interface EventType {
  id: string;
  eventName: string;
  summary: string;
  description: string;
  payloadSchema: string | null;
}

interface ExposureInfo {
  id: string;
  eventType: string;
  publishUrl: string;
  version: string;
  application: {
    id: string;
    name: string;
    environment: { id: string; name: string; color: string };
    team: { id: string; name: string };
  };
}

interface EventSpec {
  id: string;
  name: string;
  description: string;
  version: string;
  status: string;
  maintainedBy: string;
  tags: string[];
  eventTypes: EventType[];
  exposures: ExposureInfo[];
}

function buildMockEventPayload(eventType: EventType): string {
  if (!eventType.payloadSchema) {
    return JSON.stringify({ event: eventType.eventName, timestamp: new Date().toISOString() }, null, 2);
  }
  try {
    const schema = JSON.parse(eventType.payloadSchema);
    const payload: Record<string, unknown> = {};
    if (schema.properties) {
      for (const [key, prop] of Object.entries(schema.properties)) {
        const p = prop as { type?: string; format?: string; enum?: string[] };
        if (p.format === "uuid") payload[key] = "550e8400-e29b-41d4-a716-446655440000";
        else if (p.format === "email") payload[key] = "user@example.com";
        else if (p.format === "date-time") payload[key] = new Date().toISOString();
        else if (p.enum) payload[key] = p.enum[0];
        else if (p.type === "string") payload[key] = `sample_${key}`;
        else if (p.type === "number" || p.type === "integer") payload[key] = 42;
        else if (p.type === "boolean") payload[key] = true;
        else if (p.type === "object") payload[key] = {};
        else if (p.type === "array") payload[key] = [];
      }
    }
    return JSON.stringify(payload, null, 2);
  } catch {
    return JSON.stringify({ event: eventType.eventName, timestamp: new Date().toISOString() }, null, 2);
  }
}

export default function EventSpecPage({
  params,
}: {
  params: Promise<{ eventSpecId: string }>;
}) {
  const { eventSpecId } = use(params);
  const [activeEventType, setActiveEventType] = useState<string | null>(null);
  const [schemaCopied, setSchemaCopied] = useState(false);

  // Try It Out state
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

  const { data, loading, error, refetch } = useQuery<{ eventSpec: EventSpec }>(GET_EVENT_SPEC, {
    variables: { id: eventSpecId },
  });

  useEffect(() => {
    const eventTypes = data?.eventSpec?.eventTypes;
    if (eventTypes && eventTypes.length > 0 && eventTypes[0]?.id) {
      setActiveEventType(eventTypes[0].id);
      setMockResponse(null);
    }
  }, [data]);

  useEffect(() => {
    setMockResponse(null);
  }, [activeEventType]);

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

  const spec = data?.eventSpec as EventSpec | undefined;
  if (!spec) return <div className="max-w-7xl mx-auto px-8 py-12" style={{ color: "var(--dl-text-secondary)" }}>Event spec not found.</div>;

  const eventTypes: EventType[] = spec.eventTypes ?? [];
  const eventType: EventType | undefined = eventTypes.find((e) => e.id === activeEventType) ?? eventTypes[0];

  const contactTeamName = spec?.exposures?.[0]?.application?.team?.name ?? spec?.maintainedBy ?? "the team";

  const handleCopySchema = () => {
    if (eventType?.payloadSchema) {
      navigator.clipboard.writeText(eventType.payloadSchema);
      setSchemaCopied(true);
      setTimeout(() => setSchemaCopied(false), 2000);
    }
  };

  const handlePublishEvent = () => {
    if (!eventType) return;
    setSending(true);
    setMockResponse(null);
    setTimeout(() => {
      setSending(false);
      setMockResponse(JSON.stringify({ status: "accepted", eventId: "evt_" + Math.random().toString(36).slice(2, 10), timestamp: new Date().toISOString() }, null, 2));
      toast.success("Event published successfully (202 Accepted)");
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
            Describe your issue and our support team will get back to you within 24 hours.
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
            <button type="button" onClick={() => setSupportOpen(false)} className="px-5 py-2 rounded-xl text-sm font-semibold hover:bg-[var(--dl-bg-tinted)] transition-colors" style={{ color: "var(--dl-text-secondary)", border: "1px solid var(--dl-border)" }}>Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl text-sm font-bold text-white hover:scale-[1.02] transition-all shadow-md" style={{ background: "linear-gradient(to bottom right, var(--dl-accent-dark), var(--dl-accent))" }}>Submit Ticket</button>
          </div>
        </form>
      </Modal>

      {/* Feedback modal */}
      <Modal open={feedbackOpen} onClose={() => setFeedbackOpen(false)} title="Leave Feedback" size="sm">
        <form onSubmit={handleSubmitFeedback} className="space-y-4">
          <p className="text-sm" style={{ color: "var(--dl-text-secondary)" }}>Help us improve this event stream&apos;s documentation by sharing your experience.</p>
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
            <button type="button" onClick={() => setFeedbackOpen(false)} className="px-5 py-2 rounded-xl text-sm font-semibold hover:bg-[var(--dl-bg-tinted)] transition-colors" style={{ color: "var(--dl-text-secondary)", border: "1px solid var(--dl-border)" }}>Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl text-sm font-bold text-white hover:scale-[1.02] transition-all shadow-md" style={{ background: "linear-gradient(to bottom right, var(--dl-accent-dark), var(--dl-accent))" }}>Send Feedback</button>
          </div>
        </form>
      </Modal>

      {/* Contact Team modal */}
      <Modal open={contactOpen} onClose={() => setContactOpen(false)} title={`Contact ${contactTeamName}`} size="sm">
        <form onSubmit={handleSubmitContact} className="space-y-4">
          <p className="text-sm" style={{ color: "var(--dl-text-secondary)" }}>Send a message to the {contactTeamName} team about this event stream.</p>
          <div>
            <label className="text-xs font-bold uppercase tracking-wider block mb-1.5" style={{ color: "var(--dl-text-secondary)" }}>Subject</label>
            <input required type="text" value={contactSubject} onChange={(e) => setContactSubject(e.target.value)} placeholder="e.g. Question about event schema" className="w-full px-4 py-2.5 rounded-xl text-sm outline-none focus:border-[var(--dl-accent)] transition-colors" style={{ border: "1px solid var(--dl-border)", color: "var(--dl-text)", backgroundColor: "var(--dl-bg)" }} />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-wider block mb-1.5" style={{ color: "var(--dl-text-secondary)" }}>Message</label>
            <textarea required rows={4} value={contactMessage} onChange={(e) => setContactMessage(e.target.value)} placeholder="Your message..." className="w-full px-4 py-2.5 rounded-xl text-sm outline-none focus:border-[var(--dl-accent)] transition-colors resize-none" style={{ border: "1px solid var(--dl-border)", color: "var(--dl-text)", backgroundColor: "var(--dl-bg)" }} />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setContactOpen(false)} className="px-5 py-2 rounded-xl text-sm font-semibold hover:bg-[var(--dl-bg-tinted)] transition-colors" style={{ color: "var(--dl-text-secondary)", border: "1px solid var(--dl-border)" }}>Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl text-sm font-bold text-white hover:scale-[1.02] transition-all shadow-md" style={{ background: "linear-gradient(to bottom right, var(--dl-accent-dark), var(--dl-accent))" }}>Send Message</button>
          </div>
        </form>
      </Modal>

      <div className="flex max-w-[1600px] mx-auto">
        {/* Event Reference Sidebar */}
        <aside className="w-72 flex-shrink-0 h-[calc(100vh-4rem)] sticky top-16 overflow-y-auto p-6" style={{ borderRight: "1px solid var(--dl-border)", backgroundColor: "var(--dl-bg-elevated)" }}>
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-1">
              <span className="material-symbols-outlined text-xl" style={{ color: "var(--dl-accent)" }}>electric_bolt</span>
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
              Event Types
            </p>
            {eventTypes.map((et) => (
              <button
                key={et.id}
                onClick={() => setActiveEventType(et.id ?? null)}
                className="w-full text-left px-3 py-2 text-sm rounded-xl transition-colors font-medium flex items-center gap-2"
                style={
                  activeEventType === et.id
                    ? { backgroundColor: "var(--dl-bg-tinted)", color: "var(--dl-accent)" }
                    : { color: "var(--dl-text-secondary)" }
                }
                onMouseEnter={(e) => {
                  if (activeEventType !== et.id) {
                    e.currentTarget.style.color = "var(--dl-accent)";
                    e.currentTarget.style.backgroundColor = "var(--dl-bg-tinted)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (activeEventType !== et.id) {
                    e.currentTarget.style.color = "var(--dl-text-secondary)";
                    e.currentTarget.style.backgroundColor = "";
                  }
                }}
              >
                <span className="text-[9px] font-black px-1.5 py-0.5 rounded font-mono text-amber-700 bg-amber-100">
                  EVT
                </span>
                <span className="truncate text-xs">{et.summary}</span>
              </button>
            ))}

            <p className="text-[10px] font-black uppercase tracking-widest px-3 py-2 mt-4" style={{ color: "var(--dl-text-secondary)" }}>
              Resources
            </p>
            {["Delivery Guarantees", "Schema Registry", "SDKs"].map((r) => (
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
              <span className="hover:text-[var(--dl-accent)] cursor-pointer">Events</span>
              <span className="material-symbols-outlined text-[14px]">chevron_right</span>
              <span className="hover:text-[var(--dl-accent)] cursor-pointer">{spec.name}</span>
              <span className="material-symbols-outlined text-[14px]">chevron_right</span>
              <span className="font-semibold" style={{ color: "var(--dl-text)" }}>Event Types</span>
            </nav>

            {eventType && (
              <>
                {/* Event type badge */}
                <div className="flex items-center gap-3 mb-6">
                  <span className="text-xs font-black px-3 py-1.5 rounded-lg font-mono text-amber-700 bg-amber-100">
                    EVENT
                  </span>
                  <code className="text-sm font-mono font-semibold px-4 py-1.5 rounded-xl" style={{ color: "var(--dl-text)", backgroundColor: "var(--dl-bg-tinted)" }}>
                    {eventType.eventName}
                  </code>
                </div>

                <h1
                  className="text-3xl font-black tracking-tight mb-3"
                  style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
                >
                  {eventType.summary}
                </h1>
                <p className="font-medium leading-relaxed mb-8" style={{ color: "var(--dl-text-secondary)" }}>
                  {eventType.description}
                </p>

                {/* Delivery info */}
                <div className="pl-5 py-3 rounded-r-2xl mb-8" style={{ borderLeft: "4px solid var(--dl-accent)", backgroundColor: "var(--dl-bg-tinted)" }}>
                  <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: "var(--dl-accent)" }}>
                    Delivery Methods
                  </p>
                  <p className="text-sm font-semibold" style={{ color: "var(--dl-text)" }}>SSE (Server-Sent Events) or Webhook Callback</p>
                  <p className="text-xs mt-1" style={{ color: "var(--dl-text-secondary)" }}>
                    SSE subscribers receive events via a persistent connection using OIDC credentials. Callback subscribers receive HTTP POST to their configured endpoint.
                  </p>
                </div>

                {/* Payload Schema */}
                {eventType.payloadSchema && (
                  <div className="mb-8">
                    <h2
                      className="text-base font-black mb-4"
                      style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
                    >
                      Payload Schema
                    </h2>
                    <div className="bg-[#1e1e2e] rounded-2xl overflow-hidden">
                      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
                        <span className="text-xs font-semibold text-white/50">JSON Schema</span>
                        <button
                          onClick={handleCopySchema}
                          className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                          aria-label="Copy schema"
                        >
                          <span className="material-symbols-outlined text-white text-[16px]">
                            {schemaCopied ? "check" : "content_copy"}
                          </span>
                        </button>
                      </div>
                      <div className="p-5 overflow-x-auto">
                        <pre className="text-xs text-[#cdd6f4] font-mono whitespace-pre-wrap leading-relaxed">
                          {eventType.payloadSchema}
                        </pre>
                      </div>
                    </div>
                  </div>
                )}

                {/* Example Payload */}
                <div>
                  <h2
                    className="text-base font-black mb-4"
                    style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
                  >
                    Example Payload
                  </h2>
                  <div className="rounded-2xl overflow-hidden" style={{ border: "1px solid var(--dl-bg-tinted-hover)" }}>
                    <div className="px-5 py-4" style={{ backgroundColor: "var(--dl-bg-elevated)" }}>
                      <pre className="text-xs font-mono whitespace-pre-wrap leading-relaxed" style={{ color: "var(--dl-text)" }}>
                        {buildMockEventPayload(eventType)}
                      </pre>
                    </div>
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
              Event Preview
            </h3>

            {/* Event payload preview */}
            {eventType && (
              <>
                <div className="mb-6">
                  <p className="text-xs font-bold text-white/60 uppercase tracking-widest mb-3">
                    Event Type
                  </p>
                  <div className="bg-black/30 rounded-xl px-4 py-2.5 flex items-center gap-2">
                    <span className="material-symbols-outlined text-amber-400 text-[16px]">electric_bolt</span>
                    <code className="text-sm text-white font-mono font-semibold">{eventType.eventName}</code>
                  </div>
                </div>

                <div className="mb-6">
                  <p className="text-xs font-bold text-white/60 uppercase tracking-widest mb-3">
                    Sample Payload
                  </p>
                  <div className="bg-black/30 rounded-2xl p-4 relative overflow-x-auto">
                    <pre className="text-[11px] text-[#cdd6f4] font-mono whitespace-pre-wrap leading-relaxed">
                      {buildMockEventPayload(eventType)}
                    </pre>
                  </div>
                </div>

                {/* Publish button */}
                <button
                  onClick={handlePublishEvent}
                  disabled={sending}
                  className="w-full py-3 bg-gradient-to-br from-[#b5005b] to-[#e20074] text-white font-bold rounded-xl hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-[#b5005b]/30 mb-4 flex items-center justify-center gap-2 disabled:opacity-70 disabled:scale-100"
                >
                  {sending ? (
                    <>
                      <span className="material-symbols-outlined text-[18px] animate-spin">progress_activity</span>
                      Publishing...
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[18px]">send</span>
                      Publish Test Event
                    </>
                  )}
                </button>

                {/* Mock response output */}
                {mockResponse && (
                  <div className="mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="h-2 w-2 rounded-full bg-[#28c840]" />
                      <p className="text-xs font-bold text-[#28c840] uppercase tracking-widest">
                        202 Accepted
                      </p>
                    </div>
                    <div className="bg-black/40 rounded-2xl p-4 overflow-x-auto border border-white/10">
                      <pre className="text-[11px] text-[#a6e3a1] font-mono whitespace-pre-wrap leading-relaxed">
                        {mockResponse}
                      </pre>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Sandbox notice */}
            <div className="flex items-center gap-2 bg-white/5 rounded-xl p-3">
              <span className="material-symbols-outlined text-[#ffb1c6] text-[16px]">science</span>
              <p className="text-xs text-white/50">
                Events are published to a sandbox — no real downstream effects.
              </p>
            </div>

            {/* Event Stream Metrics */}
            <div className="mt-6 bg-white/5 rounded-2xl p-5 border border-white/10">
              <p className="text-xs font-bold text-white/60 uppercase tracking-widest mb-3">
                Stream Metrics
              </p>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "Throughput", value: "12k/min" },
                  { label: "Avg Latency", value: "8ms" },
                  { label: "Delivery Rate", value: "99.97%" },
                  { label: "Consumers", value: "24" },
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
