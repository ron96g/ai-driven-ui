"use client";

import { useState, useEffect } from "react";
import { useMutation } from "@apollo/client/react";
import { Modal } from "@/components/ui/Modal";
import { UPDATE_TEAM, GET_TEAM } from "@/graphql/queries/teams";
import { toast } from "sonner";

interface EditTeamModalProps {
  open: boolean;
  onClose: () => void;
  team: { id: string; name: string; description: string };
}

export function EditTeamModal({ open, onClose, team }: EditTeamModalProps) {
  const [name, setName] = useState(team.name);
  const [description, setDescription] = useState(team.description);

  useEffect(() => {
    if (open) {
      setName(team.name);
      setDescription(team.description);
    }
  }, [open, team]);

  const [updateTeam, { loading }] = useMutation(UPDATE_TEAM, {
    refetchQueries: [{ query: GET_TEAM, variables: { id: team.id } }],
    onCompleted: () => {
      toast.success("Team updated");
      onClose();
    },
    onError: (err) => toast.error(`Failed to update: ${err.message}`),
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateTeam({ variables: { id: team.id, input: { name, description } } });
  }

  return (
    <Modal open={open} onClose={onClose} title="Edit Team" size="md">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="edit-team-name" className="mb-1.5 block text-sm font-semibold text-on-surface">
            Team Name
          </label>
          <input
            id="edit-team-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <div>
          <label htmlFor="edit-team-desc" className="mb-1.5 block text-sm font-semibold text-on-surface">
            Description
          </label>
          <textarea
            id="edit-team-desc"
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full resize-none rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-full border border-outline-variant px-5 py-2 text-sm font-medium text-on-surface hover:bg-surface-container-high disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="rounded-full bg-primary px-5 py-2 text-sm font-medium text-on-primary hover:bg-primary/90 disabled:opacity-50"
          >
            {loading ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
