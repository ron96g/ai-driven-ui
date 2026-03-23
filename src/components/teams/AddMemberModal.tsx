"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { Modal } from "@/components/ui/Modal";
import { ADD_TEAM_MEMBER, GET_TEAM } from "@/graphql/queries/teams";
import { toast } from "sonner";

interface AddMemberModalProps {
  open: boolean;
  onClose: () => void;
  teamId: string;
}

export function AddMemberModal({ open, onClose, teamId }: AddMemberModalProps) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [accessLevel, setAccessLevel] = useState("MEMBER");

  const [addMember, { loading }] = useMutation(ADD_TEAM_MEMBER, {
    refetchQueries: [{ query: GET_TEAM, variables: { id: teamId } }],
    onCompleted: () => {
      toast.success("Member added to team");
      reset();
      onClose();
    },
    onError: (err) => toast.error(`Failed to add member: ${err.message}`),
  });

  function reset() {
    setName("");
    setRole("");
    setAccessLevel("MEMBER");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    addMember({ variables: { teamId, input: { name, role, accessLevel } } });
  }

  return (
    <Modal open={open} onClose={onClose} title="Add Team Member" size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="member-name" className="mb-1.5 block text-sm font-semibold text-on-surface">
            Full Name
          </label>
          <input
            id="member-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Alex Rivera"
            className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <div>
          <label htmlFor="member-role" className="mb-1.5 block text-sm font-semibold text-on-surface">
            Role
          </label>
          <input
            id="member-role"
            type="text"
            required
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="e.g. Backend Engineer"
            className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <div>
          <label htmlFor="member-access" className="mb-1.5 block text-sm font-semibold text-on-surface">
            Access Level
          </label>
          <select
            id="member-access"
            value={accessLevel}
            onChange={(e) => setAccessLevel(e.target.value)}
            className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            <option value="ADMIN">Admin</option>
            <option value="MEMBER">Member</option>
            <option value="ON_CALL">On Call</option>
          </select>
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => { reset(); onClose(); }}
            disabled={loading}
            className="rounded-full border border-outline-variant px-5 py-2 text-sm font-medium text-on-surface hover:bg-surface-container-high disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading || !name.trim() || !role.trim()}
            className="rounded-full bg-primary px-5 py-2 text-sm font-medium text-on-primary hover:bg-primary/90 disabled:opacity-50"
          >
            {loading ? "Adding…" : "Add Member"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
