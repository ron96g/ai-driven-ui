"use client";

import { useState } from "react";
import { useQuery, useMutation } from "@apollo/client/react";
import { toast } from "sonner";
import { GET_APPROVALS, APPROVE_REQUEST, REJECT_REQUEST } from "@/graphql/queries/approvals";
import { ConfirmDialog, ErrorState } from "@/components/ui";
import { ApprovalRowSkeleton } from "@/components/ui/Skeleton";
import { useEnvironment } from "@/lib/environment-context";

const STATUS_CONFIG: Record<string, { label: string; dot: string; text: string }> = {
  IN_REVIEW: { label: "In Review", dot: "bg-[#b5005b] animate-pulse", text: "text-[#b5005b]" },
  PENDING: { label: "Pending", dot: "bg-amber-400", text: "text-amber-700" },
  URGENT_REVIEW: { label: "Urgent Review", dot: "bg-[#ba1a1a] animate-pulse", text: "text-[#ba1a1a]" },
  APPROVED: { label: "Approved", dot: "bg-[#006b1b]", text: "text-[#006b1b]" },
  REJECTED: { label: "Rejected", dot: "bg-stone-400", text: "text-stone-500" },
};

const STRATEGY_LABELS: Record<string, string> = {
  AUTO: "Auto",
  SIMPLE: "Simple",
  FOUR_EYES: "Four-Eyes",
};

const STRATEGY_COLORS: Record<string, string> = {
  AUTO: "bg-[#006b1b]/10 text-[#006b1b]",
  SIMPLE: "bg-blue-100 text-blue-700",
  FOUR_EYES: "bg-purple-100 text-purple-700",
};

interface Approval {
  id: string;
  requesterTeam: string;
  requesterName: string;
  targetResource: string;
  targetResourceIcon: string;
  type: string;
  status: string;
  category: string;
  strategy: string;
  createdAt: string;
}

interface ApprovalStats {
  activeRequests: number;
  avgDecisionTimeHours: number;
}

type ConfirmMode = "approve" | "reject" | null;

export default function ApprovalsPage() {
  const { current: env, selectedId: environmentId } = useEnvironment();
  const [confirmMode, setConfirmMode] = useState<ConfirmMode>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { data, loading, error, refetch } = useQuery<{
    approvals: Approval[];
    approvalStats: ApprovalStats;
  }>(GET_APPROVALS, {
    variables: { environmentId },
  });

  const [approve, { loading: approving }] = useMutation(APPROVE_REQUEST, {
    onCompleted: () => {
      toast.success("Request approved successfully");
      refetch();
      setConfirmMode(null);
      setSelectedId(null);
    },
    onError: (err) => {
      toast.error(`Failed to approve: ${err.message}`);
      setConfirmMode(null);
    },
  });

  const [reject, { loading: rejecting }] = useMutation(REJECT_REQUEST, {
    onCompleted: () => {
      toast.success("Request rejected");
      refetch();
      setConfirmMode(null);
      setSelectedId(null);
    },
    onError: (err) => {
      toast.error(`Failed to reject: ${err.message}`);
      setConfirmMode(null);
    },
  });

  const handleConfirm = () => {
    if (!selectedId) return;
    if (confirmMode === "approve") {
      approve({ variables: { id: selectedId } });
    } else if (confirmMode === "reject") {
      reject({ variables: { id: selectedId } });
    }
  };

  const openConfirm = (mode: ConfirmMode, id: string) => {
    setSelectedId(id);
    setConfirmMode(mode);
  };

  const closeConfirm = () => {
    if (approving || rejecting) return;
    setConfirmMode(null);
    setSelectedId(null);
  };

  const handleExport = () => {
    const pending = (data?.approvals ?? []).filter((a) =>
      ["IN_REVIEW", "PENDING", "URGENT_REVIEW"].includes(a.status)
    );
    if (pending.length === 0) {
      toast.info("No pending approvals to export.");
      return;
    }
    const headers = ["ID", "Requester Team", "Requester", "Target Resource", "Type", "Strategy", "Status", "Category", "Created"];
    const rows = pending.map((a) => [
      a.id, a.requesterTeam, a.requesterName, a.targetResource, a.type, a.strategy, a.status, a.category, a.createdAt,
    ]);
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "approvals-report.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Report downloaded");
  };

  const approvals = data?.approvals ?? [];
  const stats = data?.approvalStats;

  const pending = approvals.filter((a) =>
    ["IN_REVIEW", "PENDING", "URGENT_REVIEW"].includes(a.status)
  );

  const grouped = pending.reduce<Record<string, Approval[]>>((acc, a) => {
    (acc[a.category] = acc[a.category] ?? []).push(a);
    return acc;
  }, {});

  const selectedApproval = approvals.find((a) => a.id === selectedId);

  if (error) {
    return <ErrorState message={error.message} onRetry={() => refetch()} />;
  }

  return (
    <>
      {/* Confirm dialog */}
      <ConfirmDialog
        open={confirmMode !== null}
        onClose={closeConfirm}
        onConfirm={handleConfirm}
        loading={approving || rejecting}
        variant={confirmMode === "reject" ? "danger" : "default"}
        title={confirmMode === "approve" ? "Approve Request" : "Reject Request"}
        description={
          confirmMode === "approve"
            ? `Approve access to "${selectedApproval?.targetResource ?? ""}" for ${selectedApproval?.requesterTeam ?? ""}? This cannot be undone.`
            : `Reject the request from ${selectedApproval?.requesterTeam ?? ""} for "${selectedApproval?.targetResource ?? ""}"? They will be notified.`
        }
        confirmLabel={confirmMode === "approve" ? "Approve" : "Reject"}
      />

      {/* Header */}
      <header className="mb-10 flex justify-between items-end">
        <div>
          <h1
            className="text-4xl font-black tracking-tighter mb-2"
            style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
          >
            Pending Approvals
          </h1>
          <p className="font-medium" style={{ color: "var(--dl-text-secondary)" }}>
            Review and act on outstanding subscription requests.
          </p>
          {env && (
            <div className="flex items-center gap-2 mt-2">
              <span className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: env.color }} />
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: env.color }}>
                {env.name} Environment
              </span>
            </div>
          )}
        </div>
        <button
          onClick={() => toast.info("Approval history coming soon")}
          className="flex items-center gap-2 text-white px-5 py-2.5 rounded-xl font-semibold text-sm shadow-md hover:scale-[1.02] transition-all"
          style={{ background: "linear-gradient(to bottom right, var(--dl-accent-dark), var(--dl-accent))" }}
        >
          <span className="material-symbols-outlined text-[18px]">history</span>
          View History
        </button>
      </header>

      {/* Stats bar */}
      <div className="grid grid-cols-2 gap-6 mb-12">
        <div className="p-6 rounded-3xl flex items-center gap-5" style={{ backgroundColor: "var(--dl-bg-tinted)" }}>
          <div className="p-3 rounded-2xl" style={{ background: "linear-gradient(to bottom right, var(--dl-accent-dark), var(--dl-accent))" }}>
            <span className="material-symbols-outlined text-white text-2xl">pending_actions</span>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: "var(--dl-accent)" }}>
              Active Requests
            </p>
            <p
              className="text-3xl font-black"
              style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
            >
              {stats?.activeRequests.toString().padStart(2, "0") ?? "—"}
            </p>
          </div>
        </div>
        <div className="p-6 rounded-3xl flex items-center gap-5" style={{ backgroundColor: "var(--dl-bg-tinted)" }}>
          <div className="p-3 bg-[#006b1b]/10 rounded-2xl">
            <span className="material-symbols-outlined text-[#006b1b] text-2xl">timer</span>
          </div>
          <div>
            <p className="text-xs font-bold text-[#006b1b] uppercase tracking-widest mb-1">
              Avg Decision Time
            </p>
            <p
              className="text-3xl font-black"
              style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
            >
              {stats?.avgDecisionTimeHours ?? "—"}
              <span className="text-base font-semibold" style={{ color: "var(--dl-text-secondary)" }}>h</span>
            </p>
          </div>
        </div>
      </div>

      {/* Approval tables grouped by category */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <ApprovalRowSkeleton key={i} />
          ))}
        </div>
      ) : pending.length === 0 ? (
        <div className="text-center py-20">
          <span className="material-symbols-outlined text-6xl mb-4 block" style={{ color: "var(--dl-border)" }}>
            check_circle
          </span>
          <p className="font-semibold" style={{ color: "var(--dl-text-secondary)" }}>No pending approvals. All caught up!</p>
        </div>
      ) : (
        <div className="space-y-10">
          {Object.entries(grouped).map(([category, categoryApprovals], groupIdx) => (
            <div key={category} style={{ animation: `fade-in-up 0.4s ease-out ${groupIdx * 0.1}s both` }}>
              {/* Category header */}
              <div className="flex items-center gap-4 mb-4">
                <div className="w-1 h-5 rounded-full flex-shrink-0" style={{ background: "linear-gradient(to bottom, var(--dl-accent-dark), var(--dl-accent))" }} />
                <h2
                  className="font-black text-sm uppercase tracking-wide"
                  style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
                >
                  {category}
                </h2>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full" style={{ backgroundColor: "var(--dl-bg-tinted-hover)", color: "var(--dl-accent-dark)" }}>
                  {categoryApprovals.length} Pending
                </span>
                <div className="h-px flex-1" style={{ backgroundColor: "var(--dl-border)" }} />
              </div>

              {/* Table */}
              <div className="rounded-3xl overflow-hidden shadow-sm" style={{ backgroundColor: "var(--dl-bg-elevated)" }}>
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ borderBottom: "1px solid var(--dl-bg-tinted-hover)" }}>
                      <th className="text-left px-6 py-4 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>
                        Requester Team
                      </th>
                      <th className="text-left px-6 py-4 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>
                        Target Resource
                      </th>
                      <th className="text-left px-6 py-4 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>
                        Type
                      </th>
                      <th className="text-left px-6 py-4 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>
                        Strategy
                      </th>
                      <th className="text-left px-6 py-4 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>
                        Status
                      </th>
                      <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {categoryApprovals.map((appr, idx) => {
                      const status = STATUS_CONFIG[appr.status] ?? STATUS_CONFIG.PENDING;
                      const isUrgent = appr.status === "URGENT_REVIEW";
                      const isActing = (approving || rejecting) && selectedId === appr.id;

                      return (
                        <tr
                          key={appr.id}
                          className={`${isUrgent ? "border-l-4 border-[#ba1a1a]" : ""} hover:bg-[var(--dl-bg)] transition-colors`}
                          style={idx < categoryApprovals.length - 1 ? { borderBottom: "1px solid var(--dl-bg-tinted-hover)" } : undefined}
                        >
                          <td className="px-6 py-4">
                            <p className="font-semibold text-sm" style={{ color: "var(--dl-text)" }}>{appr.requesterTeam}</p>
                            <p className="text-xs" style={{ color: "var(--dl-text-secondary)" }}>{appr.requesterName}</p>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="p-2 rounded-xl" style={{ backgroundColor: "var(--dl-bg-tinted)" }}>
                                <span className="material-symbols-outlined text-lg" style={{ color: "var(--dl-accent)" }}>
                                  {appr.targetResourceIcon}
                                </span>
                              </div>
                              <span className="font-medium text-sm" style={{ color: "var(--dl-text)" }}>
                                {appr.targetResource}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#b5005b]/10 text-[#b5005b]"
                            >
                              Subscription
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`text-xs font-bold px-2.5 py-1 rounded-full ${STRATEGY_COLORS[appr.strategy] ?? ""}`}
                              style={!STRATEGY_COLORS[appr.strategy] ? { backgroundColor: "var(--dl-bg-tinted-deep)", color: "var(--dl-text-secondary)" } : undefined}
                            >
                              {STRATEGY_LABELS[appr.strategy] ?? appr.strategy}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <span className={`h-2 w-2 rounded-full ${status.dot}`} />
                              <span className={`text-xs font-semibold ${status.text}`}>
                                {status.label}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => openConfirm("approve", appr.id)}
                                disabled={isActing}
                                className="px-3 py-1.5 text-xs font-bold bg-[#006b1b]/10 text-[#006b1b] rounded-xl hover:bg-[#006b1b]/20 transition-colors flex items-center gap-1 disabled:opacity-50"
                              >
                                {isActing && confirmMode === "approve" ? (
                                  <span className="material-symbols-outlined text-[14px] animate-spin">progress_activity</span>
                                ) : (
                                  <span className="material-symbols-outlined text-[14px]">check</span>
                                )}
                                Approve
                              </button>
                              <button
                                onClick={() => openConfirm("reject", appr.id)}
                                disabled={isActing}
                                className="px-3 py-1.5 text-xs font-bold bg-[#ba1a1a]/10 text-[#ba1a1a] rounded-xl hover:bg-[#ba1a1a]/20 transition-colors flex items-center gap-1 disabled:opacity-50"
                              >
                                <span className="material-symbols-outlined text-[14px]">close</span>
                                Reject
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="mt-12 flex items-center justify-between text-sm" style={{ color: "var(--dl-text-secondary)" }}>
        <p>
          Showing <span className="font-semibold" style={{ color: "var(--dl-text)" }}>{pending.length}</span> of{" "}
          <span className="font-semibold" style={{ color: "var(--dl-text)" }}>{stats?.activeRequests ?? approvals.length}</span> total
          pending requests
        </p>
        <div className="flex gap-6">
          <button
            onClick={handleExport}
            className="hover:text-[var(--dl-accent)] transition-colors font-medium flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-[16px]">download</span>
            Export Report
          </button>
          <button
            onClick={() => toast.info("Help Center coming soon")}
            className="hover:text-[var(--dl-accent)] transition-colors font-medium flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-[16px]">help_outline</span>
            Help Center
          </button>
        </div>
      </div>
    </>
  );
}
