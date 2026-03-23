"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";

interface CommandItem {
  id: string;
  label: string;
  icon: string;
  group: "Pages" | "Actions" | "Recent";
  action: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const navigate = useCallback(
    (path: string) => {
      onClose();
      router.push(path);
    },
    [onClose, router],
  );

  const items: CommandItem[] = useMemo(
    () => [
      // Pages
      { id: "teams", label: "Teams", icon: "groups", group: "Pages", action: () => navigate("/dashboard/teams") },
      { id: "applications", label: "Applications", icon: "apps", group: "Pages", action: () => navigate("/dashboard/applications") },
      { id: "approvals", label: "Approvals", icon: "approval", group: "Pages", action: () => navigate("/dashboard/approvals") },
      { id: "catalogue", label: "API Catalogue", icon: "auto_stories", group: "Pages", action: () => navigate("/catalogue") },
      // Actions
      { id: "toggle-theme", label: "Toggle Dark Mode", icon: "dark_mode", group: "Actions", action: () => {
        const html = document.documentElement;
        const current = html.getAttribute("data-theme");
        html.setAttribute("data-theme", current === "dark" ? "light" : "dark");
        localStorage.setItem("dl-theme", current === "dark" ? "light" : "dark");
        onClose();
      }},
      { id: "create-team", label: "Create New Team", icon: "group_add", group: "Actions", action: () => { navigate("/dashboard/teams?action=create"); }},
      { id: "register-app", label: "Register Application", icon: "add_circle", group: "Actions", action: () => { navigate("/dashboard/applications?action=register"); }},
      { id: "register-spec", label: "Register API Spec", icon: "note_add", group: "Actions", action: () => { navigate("/catalogue?action=register"); }},
      // Recent
      { id: "recent-teams", label: "Teams", icon: "history", group: "Recent", action: () => navigate("/dashboard/teams") },
      { id: "recent-catalogue", label: "API Catalogue", icon: "history", group: "Recent", action: () => navigate("/catalogue") },
    ],
    [navigate, onClose],
  );

  const filtered = useMemo(() => {
    if (!query.trim()) return items;
    const q = query.toLowerCase();
    return items.filter((item) => item.label.toLowerCase().includes(q));
  }, [query, items]);

  const groups = useMemo(() => {
    const map = new Map<string, CommandItem[]>();
    for (const item of filtered) {
      const arr = map.get(item.group) ?? [];
      arr.push(item);
      map.set(item.group, arr);
    }
    return map;
  }, [filtered]);

  // Reset state when opened
  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      // Focus input after animation frame
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => (i + 1) % Math.max(filtered.length, 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => (i - 1 + filtered.length) % Math.max(filtered.length, 1));
      } else if (e.key === "Enter") {
        e.preventDefault();
        filtered[activeIndex]?.action();
      } else if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    },
    [filtered, activeIndex, onClose],
  );

  // Scroll active item into view
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const activeEl = list.querySelector(`[data-index="${activeIndex}"]`);
    if (activeEl) {
      activeEl.scrollIntoView({ block: "nearest" });
    }
  }, [activeIndex]);

  // Reset index when results change
  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  let flatIndex = 0;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[90] bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Palette */}
      <div
        className="fixed inset-x-0 top-[15vh] z-[91] mx-auto w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden"
        style={{
          backgroundColor: "var(--dl-bg-elevated)",
          border: "1px solid var(--dl-border)",
          animation: "palette-in 200ms ease-out",
        }}
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onKeyDown={handleKeyDown}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 px-5 py-4" style={{ borderBottom: "1px solid var(--dl-border-subtle)" }}>
          <span className="material-symbols-outlined text-xl" style={{ color: "var(--dl-text-tertiary)" }}>
            search
          </span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or search..."
            className="flex-1 bg-transparent text-sm outline-none"
            style={{ color: "var(--dl-text)" }}
            aria-label="Search commands"
            autoComplete="off"
            spellCheck={false}
          />
          <kbd
            className="px-2 py-0.5 rounded text-[10px] font-bold"
            style={{ backgroundColor: "var(--dl-bg-tinted)", color: "var(--dl-text-tertiary)", border: "1px solid var(--dl-border-subtle)" }}
          >
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div ref={listRef} className="max-h-[50vh] overflow-y-auto py-2">
          {filtered.length === 0 ? (
            <div className="px-5 py-8 text-center text-sm" style={{ color: "var(--dl-text-tertiary)" }}>
              No results found for &ldquo;{query}&rdquo;
            </div>
          ) : (
            Array.from(groups.entries()).map(([groupName, groupItems]) => (
              <div key={groupName}>
                <div
                  className="px-5 py-1.5 text-[10px] font-bold uppercase tracking-widest"
                  style={{ color: "var(--dl-text-tertiary)" }}
                >
                  {groupName}
                </div>
                {groupItems.map((item) => {
                  const idx = flatIndex++;
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      data-index={idx}
                      onClick={item.action}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className="flex w-full items-center gap-3 px-5 py-2.5 text-left text-sm transition-colors"
                      style={{
                        backgroundColor: isActive ? "var(--dl-bg-tinted)" : "transparent",
                        color: isActive ? "var(--dl-text)" : "var(--dl-text-secondary)",
                      }}
                    >
                      <span className="material-symbols-outlined text-[18px]" style={{ color: isActive ? "var(--dl-accent)" : "var(--dl-text-tertiary)" }}>
                        {item.icon}
                      </span>
                      <span className="flex-1 font-medium">{item.label}</span>
                      {isActive && (
                        <span className="text-[10px] font-bold" style={{ color: "var(--dl-text-tertiary)" }}>
                          Enter
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div
          className="flex items-center justify-between px-5 py-2.5 text-[10px]"
          style={{ borderTop: "1px solid var(--dl-border-subtle)", color: "var(--dl-text-tertiary)" }}
        >
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded font-bold" style={{ backgroundColor: "var(--dl-bg-tinted)", border: "1px solid var(--dl-border-subtle)" }}>↑↓</kbd> Navigate</span>
            <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded font-bold" style={{ backgroundColor: "var(--dl-bg-tinted)", border: "1px solid var(--dl-border-subtle)" }}>↵</kbd> Select</span>
          </div>
          <span>DevLuminary Command Palette</span>
        </div>
      </div>
    </>
  );
}
