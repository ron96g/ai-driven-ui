"use client";

import { use, useState } from "react";
import { useQuery, useMutation } from "@apollo/client/react";
import { GET_TEAM } from "@/graphql/queries/teams";
import { APPROVE_REQUEST as APPROVE_MUT, REJECT_REQUEST as REJECT_MUT } from "@/graphql/queries/approvals";
import Link from "next/link";
import { ErrorState } from "@/components/ui/ErrorState";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EditTeamModal } from "@/components/teams/EditTeamModal";
import { AddMemberModal } from "@/components/teams/AddMemberModal";
import { useEnvironment } from "@/lib/environment-context";
import { toast } from "sonner";

const ACCESS_COLORS: Record<string, string> = {
  ADMIN: "bg-[#b5005b]/10 text-[#b5005b]",
  MEMBER: "bg-[#f9dbe1] text-[#5b3f46]",
  ON_CALL: "bg-[#006b1b]/10 text-[#006b1b]",
};

const APP_STATUS_COLORS: Record<string, string> = {
  HEALTHY: "bg-[#006b1b]",
  WARNING: "bg-amber-400",
  DOWN: "bg-[#ba1a1a]",
};

const STRATEGY_LABELS: Record<string, string> = {
  AUTO: "Auto",
  SIMPLE: "Simple",
  FOUR_EYES: "Four-Eyes",
};

interface TeamMember {
  id: string;
  name: string;
  role: string;
  accessLevel: string;
}

interface Application {
  id: string;
  name: string;
  status: string;
}

interface Approval {
  id: string;
  requesterTeam: string;
  targetResource: string;
  type: string;
  strategy: string;
  status: string;
  createdAt: string;
}

interface Team {
  id: string;
  name: string;
  description: string;
  memberCount: number;
  activeProjects: number;
  techStack: string[];
  incidents: number;
  environmentId: string;
  environment: { id: string; name: string; color: string; status: string };
  members: TeamMember[];
  applications: Application[];
  pendingApprovals: Approval[];
}

export default function TeamDetailsPage({
  params,
}: {
  params: Promise<{ teamId: string }>;
}) {
  const { teamId } = use(params);
  const { data, loading, error, refetch } = useQuery<{ team: Team }>(GET_TEAM, {
    variables: { id: teamId },
  });

  const [editOpen, setEditOpen] = useState(false);
  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<{ id: string; action: "approve" | "reject" } | null>(null);

  const [approveRequest, { loading: approving }] = useMutation(APPROVE_MUT, {
    refetchQueries: [{ query: GET_TEAM, variables: { id: teamId } }],
    onCompleted: () => {
      toast.success("Request approved");
      setPendingAction(null);
    },
    onError: (err) => toast.error(`Failed: ${err.message}`),
  });

  const [rejectRequest, { loading: rejecting }] = useMutation(REJECT_MUT, {
    refetchQueries: [{ query: GET_TEAM, variables: { id: teamId } }],
    onCompleted: () => {
      toast.success("Request rejected");
      setPendingAction(null);
    },
    onError: (err) => toast.error(`Failed: ${err.message}`),
  });

  function handleConfirm() {
    if (!pendingAction) return;
    if (pendingAction.action === "approve") {
      approveRequest({ variables: { id: pendingAction.id } });
    } else {
      rejectRequest({ variables: { id: pendingAction.id } });
    }
  }

  if (loading) {
    return (
      <div className="animate-pulse space-y-8">
        <div className="h-10 rounded-2xl w-64" style={{ backgroundColor: "var(--dl-bg-tinted)" }} />
        <div className="h-48 rounded-3xl" style={{ backgroundColor: "var(--dl-bg-tinted)" }} />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        message={error.message}
        onRetry={() => refetch()}
        className="mt-8"
      />
    );
  }

  const team = data?.team;
  if (!team) {
    return <div style={{ color: "var(--dl-text-secondary)" }}>Team not found.</div>;
  }

  return (
    <>
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-sm mb-8" style={{ color: "var(--dl-text-secondary)" }}>
        <Link href="/dashboard/teams" className="hover:text-[var(--dl-accent)] transition-colors" style={{ color: "inherit" }}>
          Teams
        </Link>
        <span className="material-symbols-outlined text-[14px]">chevron_right</span>
        <span className="font-semibold" style={{ color: "var(--dl-text)" }}>{team.name}</span>
      </nav>

      {/* Header */}
      <header className="mb-10 flex justify-between items-start">
        <div>
          <h1
            className="text-4xl font-black tracking-tighter mb-2"
            style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
          >
            {team.name}{" "}
            <span className="italic font-light" style={{ color: "var(--dl-text-secondary)" }}>squad</span>
          </h1>
          <p className="font-medium max-w-xl leading-relaxed" style={{ color: "var(--dl-text-secondary)" }}>
            {team.description}
          </p>
          {team.environment && (
            <div className="flex items-center gap-2 mt-2">
              <span className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: team.environment.color }} />
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: team.environment.color }}>
                {team.environment.name} Environment
              </span>
            </div>
          )}
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setEditOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-[var(--dl-bg-tinted)] transition-colors"
            style={{ border: "1px solid var(--dl-border)", color: "var(--dl-accent-dark)" }}
          >
            <span className="material-symbols-outlined text-[18px]">edit</span>
            Edit Team
          </button>
          <button
            onClick={() => setAddMemberOpen(true)}
            className="flex items-center gap-2 text-white px-5 py-2.5 rounded-xl font-semibold text-sm shadow-md hover:scale-[1.02] transition-all"
            style={{ background: "linear-gradient(to bottom right, var(--dl-accent-dark), var(--dl-accent))" }}
          >
            <span className="material-symbols-outlined text-[18px]">person_add</span>
            Add Member
          </button>
        </div>
      </header>

      {/* 12-col bento grid */}
      <div className="grid grid-cols-12 gap-8">
        {/* Col-span-8: Members + Applications */}
        <div className="col-span-8 space-y-8">
          {/* Members */}
          <div className="rounded-3xl p-8 shadow-sm" style={{ backgroundColor: "var(--dl-bg-elevated)" }}>
            <h2
              className="text-lg font-black mb-6"
              style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
            >
              Team Members
            </h2>
            {team.members.length === 0 ? (
              <p className="text-sm" style={{ color: "var(--dl-text-secondary)" }}>No members yet. Add one above.</p>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {team.members.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center gap-4 p-4 rounded-2xl"
                    style={{ backgroundColor: "var(--dl-bg)", border: "1px solid var(--dl-bg-tinted-hover)" }}
                  >
                    <div className="h-10 w-10 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0" style={{ background: "linear-gradient(to bottom right, var(--dl-accent-dark), var(--dl-accent))" }}>
                      {member.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate" style={{ color: "var(--dl-text)" }}>{member.name}</p>
                      <p className="text-xs" style={{ color: "var(--dl-text-secondary)" }}>{member.role}</p>
                    </div>
                    <span
                      className={`ml-auto text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider flex-shrink-0 ${ACCESS_COLORS[member.accessLevel] ?? "bg-[#f9dbe1] text-[#5b3f46]"}`}
                    >
                      {member.accessLevel.replace("_", " ")}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Applications Owned */}
          <div className="rounded-3xl p-8 shadow-sm" style={{ backgroundColor: "var(--dl-bg-elevated)" }}>
            <h2
              className="text-lg font-black mb-6"
              style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
            >
              Applications Owned
            </h2>
            {team.applications.length === 0 ? (
              <p className="text-sm" style={{ color: "var(--dl-text-secondary)" }}>No applications yet.</p>
            ) : (
              <div className="space-y-3">
                {team.applications.map((app) => (
                  <Link key={app.id} href={`/dashboard/applications/${app.id}`}>
                    <div className="flex items-center gap-4 p-4 rounded-2xl hover:shadow-sm transition-all cursor-pointer" style={{ backgroundColor: "var(--dl-bg)", border: "1px solid var(--dl-bg-tinted-hover)" }}>
                      <div className="p-2 rounded-xl" style={{ backgroundColor: "var(--dl-bg-tinted-hover)" }}>
                        <span className="material-symbols-outlined text-xl" style={{ color: "var(--dl-accent)" }}>
                          deployed_code
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm truncate" style={{ color: "var(--dl-text)" }}>{app.name}</p>
                      </div>
                      <span
                        className={`h-2.5 w-2.5 rounded-full flex-shrink-0 ${APP_STATUS_COLORS[app.status] ?? "bg-stone-400"}`}
                      />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Col-span-4: Stats sidebar */}
        <div className="col-span-4 space-y-6">
          {/* Team stats card */}
          <div className="bg-gradient-to-br from-[#3e2b30] to-[#27171b] rounded-3xl p-8 text-white">
            <p className="text-xs font-bold text-[#ffb1c6] uppercase tracking-widest mb-2">
              Team Overview
            </p>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-[#ffecef]/60 mb-1">Members</p>
                <p
                  className="text-3xl font-black tracking-tight"
                  style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif" }}
                >
                  {team.memberCount}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#ffecef]/60 mb-1">Active Projects</p>
                <p
                  className="text-3xl font-black tracking-tight"
                  style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif" }}
                >
                  {team.activeProjects}
                </p>
              </div>
              <p className="text-xs text-[#ffecef]/60">
                {team.incidents} incident{team.incidents !== 1 ? "s" : ""}
              </p>
            </div>
          </div>

          {/* Pending approvals */}
          <div className="rounded-3xl p-6 shadow-sm" style={{ backgroundColor: "var(--dl-bg-elevated)" }}>
            <h3
              className="text-sm font-black mb-4"
              style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
            >
              Pending Approvals
            </h3>
            {team.pendingApprovals.length === 0 ? (
              <p className="text-xs" style={{ color: "var(--dl-text-secondary)" }}>No pending approvals.</p>
            ) : (
              <div className="space-y-3">
                {team.pendingApprovals.map((appr) => (
                  <div key={appr.id} className="p-3 rounded-xl" style={{ backgroundColor: "var(--dl-bg-tinted)" }}>
                    <p className="text-xs font-semibold truncate" style={{ color: "var(--dl-text)" }}>{appr.targetResource}</p>
                    <p className="text-[10px] font-bold mt-0.5" style={{ color: "var(--dl-text-secondary)" }}>
                      {appr.type} · {STRATEGY_LABELS[appr.strategy] ?? appr.strategy}
                    </p>
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => setPendingAction({ id: appr.id, action: "approve" })}
                        className="flex-1 py-1 text-[10px] font-bold bg-[#006b1b]/10 text-[#006b1b] rounded-lg hover:bg-[#006b1b]/20 transition-colors"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => setPendingAction({ id: appr.id, action: "reject" })}
                        className="flex-1 py-1 text-[10px] font-bold bg-[#ba1a1a]/10 text-[#ba1a1a] rounded-lg hover:bg-[#ba1a1a]/20 transition-colors"
                      >
                        Deny
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Tech stack */}
          <div className="rounded-3xl p-6 shadow-sm" style={{ backgroundColor: "var(--dl-bg-elevated)" }}>
            <h3
              className="text-sm font-black mb-4"
              style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-text)" }}
            >
              Tech Stack
            </h3>
            <div className="flex flex-wrap gap-2">
              {team.techStack.map((tech) => (
                <span
                  key={tech}
                  className="text-xs font-semibold px-3 py-1.5 rounded-full"
                  style={{ backgroundColor: "var(--dl-bg-tinted)", color: "var(--dl-accent-dark)", border: "1px solid var(--dl-border)" }}
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <EditTeamModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        team={{ id: team.id, name: team.name, description: team.description }}
      />
      <AddMemberModal
        open={addMemberOpen}
        onClose={() => setAddMemberOpen(false)}
        teamId={team.id}
      />
      <ConfirmDialog
        open={!!pendingAction}
        onClose={() => setPendingAction(null)}
        onConfirm={handleConfirm}
        title={pendingAction?.action === "approve" ? "Approve Request" : "Reject Request"}
        description={
          pendingAction?.action === "approve"
            ? "Are you sure you want to approve this request?"
            : "Are you sure you want to deny this request? This cannot be undone."
        }
        confirmLabel={pendingAction?.action === "approve" ? "Approve" : "Reject"}
        variant={pendingAction?.action === "reject" ? "danger" : "default"}
        loading={approving || rejecting}
      />
    </>
  );
}
