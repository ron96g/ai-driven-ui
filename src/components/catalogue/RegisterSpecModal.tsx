"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/Modal";
import { CREATE_API_SPEC, GET_CATALOGUE_SPECS } from "@/graphql/queries/catalogue";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function RegisterSpecModal({ open, onClose }: Props) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [version, setVersion] = useState("v1.0.0");
  const [maintainedBy, setMaintainedBy] = useState("");
  const [tagsRaw, setTagsRaw] = useState("");

  const [createSpec, { loading }] = useMutation(CREATE_API_SPEC, {
    refetchQueries: [{ query: GET_CATALOGUE_SPECS }],
    onCompleted: (data: unknown) => {
      const d = data as { createApiSpec: { name: string } };
      toast.success(`"${d.createApiSpec.name}" registered in the catalogue`);
      handleClose();
    },
    onError: (err) => {
      toast.error(`Failed to register spec: ${err.message}`);
    },
  });

  const handleClose = () => {
    if (loading) return;
    setName("");
    setDescription("");
    setVersion("v1.0.0");
    setMaintainedBy("");
    setTagsRaw("");
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim() || !maintainedBy.trim()) return;
    const tags = tagsRaw
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    createSpec({
      variables: {
        input: { name: name.trim(), description: description.trim(), version, maintainedBy: maintainedBy.trim(), tags },
      },
    });
  };

  return (
    <Modal open={open} onClose={handleClose} title="Register API Specification" size="md">
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Name */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-widest mb-1.5" style={{ color: "var(--dl-text-secondary)" }}>
            Specification Name <span style={{ color: "var(--dl-accent)" }}>*</span>
          </label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Payment Gateway API"
            className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors"
            style={{ borderColor: "var(--dl-border)", color: "var(--dl-text)", backgroundColor: "var(--dl-bg)" }}
            onFocus={(e) => (e.currentTarget.style.borderColor = "var(--dl-accent)")}
            onBlur={(e) => (e.currentTarget.style.borderColor = "var(--dl-border)")}
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-widest mb-1.5" style={{ color: "var(--dl-text-secondary)" }}>
            Description <span style={{ color: "var(--dl-accent)" }}>*</span>
          </label>
          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief description of this API..."
            className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors resize-none"
            style={{ borderColor: "var(--dl-border)", color: "var(--dl-text)", backgroundColor: "var(--dl-bg)" }}
            onFocus={(e) => (e.currentTarget.style.borderColor = "var(--dl-accent)")}
            onBlur={(e) => (e.currentTarget.style.borderColor = "var(--dl-border)")}
          />
        </div>

        {/* Version */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-widest mb-1.5" style={{ color: "var(--dl-text-secondary)" }}>
            Version <span style={{ color: "var(--dl-accent)" }}>*</span>
          </label>
          <input
            required
            value={version}
            onChange={(e) => setVersion(e.target.value)}
            placeholder="v1.0.0"
            className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors font-mono"
            style={{ borderColor: "var(--dl-border)", color: "var(--dl-text)", backgroundColor: "var(--dl-bg)" }}
            onFocus={(e) => (e.currentTarget.style.borderColor = "var(--dl-accent)")}
            onBlur={(e) => (e.currentTarget.style.borderColor = "var(--dl-border)")}
          />
        </div>

        {/* Maintained by */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-widest mb-1.5" style={{ color: "var(--dl-text-secondary)" }}>
            Maintained By <span style={{ color: "var(--dl-accent)" }}>*</span>
          </label>
          <input
            required
            value={maintainedBy}
            onChange={(e) => setMaintainedBy(e.target.value)}
            placeholder="e.g. Payments Team"
            className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors"
            style={{ borderColor: "var(--dl-border)", color: "var(--dl-text)", backgroundColor: "var(--dl-bg)" }}
            onFocus={(e) => (e.currentTarget.style.borderColor = "var(--dl-accent)")}
            onBlur={(e) => (e.currentTarget.style.borderColor = "var(--dl-border)")}
          />
        </div>

        {/* Tags */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-widest mb-1.5" style={{ color: "var(--dl-text-secondary)" }}>
            Tags <span style={{ opacity: 0.5 }}>(comma-separated)</span>
          </label>
          <input
            value={tagsRaw}
            onChange={(e) => setTagsRaw(e.target.value)}
            placeholder="payments, webhooks, authentication"
            className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors"
            style={{ borderColor: "var(--dl-border)", color: "var(--dl-text)", backgroundColor: "var(--dl-bg)" }}
            onFocus={(e) => (e.currentTarget.style.borderColor = "var(--dl-accent)")}
            onBlur={(e) => (e.currentTarget.style.borderColor = "var(--dl-border)")}
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold border transition-colors disabled:opacity-50"
            style={{ color: "var(--dl-text-secondary)", borderColor: "var(--dl-border)" }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "var(--dl-bg-tinted)")}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading || !name.trim() || !description.trim() || !maintainedBy.trim()}
            className="px-5 py-2.5 rounded-xl text-sm font-bold text-white hover:scale-[1.02] transition-all disabled:opacity-50 disabled:scale-100 flex items-center gap-2 shadow-md"
            style={{ background: "linear-gradient(to bottom right, var(--dl-accent-dark), var(--dl-accent))" }}
          >
            {loading ? (
              <>
                <span className="material-symbols-outlined text-[16px] animate-spin">progress_activity</span>
                Registering…
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-[16px]">add_circle</span>
                Register Specification
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
