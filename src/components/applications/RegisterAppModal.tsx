"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { Modal } from "@/components/ui/Modal";
import { CREATE_APPLICATION, GET_APPLICATIONS } from "@/graphql/queries/applications";
import { GET_TEAMS } from "@/graphql/queries/teams";
import { toast } from "sonner";

interface RegisterAppModalProps {
  open: boolean;
  onClose: () => void;
  environmentId: string;
}

const CATEGORIES = ["Infrastructure", "Platform Services", "Data", "Security", "Developer Tools"];

interface Team {
  id: string;
  name: string;
}

export function RegisterAppModal({ open, onClose, environmentId }: RegisterAppModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [teamId, setTeamId] = useState("");

  const { data: teamsData } = useQuery<{ teams: Team[] }>(GET_TEAMS, {
    variables: { environmentId },
  });
  const teams = teamsData?.teams ?? [];

  const [createApp, { loading }] = useMutation(CREATE_APPLICATION, {
    refetchQueries: [{ query: GET_APPLICATIONS, variables: { environmentId } }],
    onCompleted: () => {
      toast.success("Application registered");
      reset();
      onClose();
    },
    onError: (err) => toast.error(`Failed: ${err.message}`),
  });

  function reset() {
    setName("");
    setDescription("");
    setCategory(CATEGORIES[0]);
    setTeamId("");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!teamId) return;
    createApp({ variables: { input: { name, description, category, teamId, environmentId } } });
  }

  return (
    <Modal open={open} onClose={() => { reset(); onClose(); }} title="Register New Application" size="lg">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="app-name" className="mb-1.5 block text-sm font-semibold text-on-surface">
              App Name
            </label>
            <input
              id="app-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. auth-service"
              className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div>
            <label htmlFor="app-team" className="mb-1.5 block text-sm font-semibold text-on-surface">
              Owner Team
            </label>
            <select
              id="app-team"
              required
              value={teamId}
              onChange={(e) => setTeamId(e.target.value)}
              className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="">Select a team…</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="app-desc" className="mb-1.5 block text-sm font-semibold text-on-surface">
            Description
          </label>
          <textarea
            id="app-desc"
            required
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What does this application do?"
            className="w-full resize-none rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div>
          <label htmlFor="app-category" className="mb-1.5 block text-sm font-semibold text-on-surface">
            Category
          </label>
          <select
            id="app-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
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
            disabled={loading || !name.trim() || !description.trim() || !teamId}
            className="rounded-full bg-primary px-5 py-2 text-sm font-medium text-on-primary hover:bg-primary/90 disabled:opacity-50"
          >
            {loading ? "Registering…" : "Register App"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
