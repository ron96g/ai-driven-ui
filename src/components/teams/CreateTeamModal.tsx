"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { Modal } from "@/components/ui/Modal";
import { CREATE_TEAM, GET_TEAMS } from "@/graphql/queries/teams";
import { toast } from "sonner";

interface CreateTeamModalProps {
  open: boolean;
  onClose: () => void;
  environmentId: string;
}

export function CreateTeamModal({ open, onClose, environmentId }: CreateTeamModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [createTeam, { loading }] = useMutation(CREATE_TEAM, {
    refetchQueries: [{ query: GET_TEAMS, variables: { environmentId } }],
    onCompleted: () => {
      toast.success("Team created successfully");
      resetAndClose();
    },
    onError: (err) => {
      toast.error(`Failed to create team: ${err.message}`);
    },
  });

  function resetAndClose() {
    setName("");
    setDescription("");
    onClose();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !description.trim()) return;
    createTeam({ variables: { input: { name: name.trim(), description: description.trim(), environmentId } } });
  }

  return (
    <Modal open={open} onClose={resetAndClose} title="Create New Team" description="Set up a new engineering squad.">
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Name */}
        <div>
          <label htmlFor="team-name" className="mb-1.5 block text-sm font-semibold text-on-surface">
            Team Name
          </label>
          <input
            id="team-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Core Platform"
            className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        {/* Description */}
        <div>
          <label htmlFor="team-desc" className="mb-1.5 block text-sm font-semibold text-on-surface">
            Description
          </label>
          <textarea
            id="team-desc"
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What does this team own?"
            className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={resetAndClose}
            disabled={loading}
            className="rounded-full border border-outline-variant px-5 py-2 text-sm font-medium text-on-surface transition-colors hover:bg-surface-container-high disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading || !name.trim() || !description.trim()}
            className="rounded-full bg-primary px-5 py-2 text-sm font-medium text-on-primary transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="material-symbols-outlined animate-spin text-[16px]">progress_activity</span>
                Creating…
              </span>
            ) : (
              "Create Team"
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
