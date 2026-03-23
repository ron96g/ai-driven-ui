"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import { useTheme } from "@/lib/theme-context";
import EnvironmentSelector from "@/components/layout/EnvironmentSelector";

const SEARCH_ROUTES = [
  { label: "Teams", href: "/dashboard/teams", icon: "group" },
  { label: "Applications", href: "/dashboard/applications", icon: "layers" },
  { label: "Approvals", href: "/dashboard/approvals", icon: "fact_check" },
  { label: "Catalogue", href: "/catalogue", icon: "menu_book" },
];

const NOTIFICATIONS = [
  { id: 1, icon: "warning", color: "text-amber-500", title: "Payment API latency spike", time: "2m ago", unread: true },
  { id: 2, icon: "check_circle", color: "text-[var(--dl-success)]", title: "Deployment succeeded: auth-service v2.4.1", time: "18m ago", unread: true },
  { id: 3, icon: "pending_actions", color: "text-[var(--dl-accent-dark)]", title: "3 approval requests awaiting review", time: "1h ago", unread: false },
  { id: 4, icon: "security", color: "text-blue-500", title: "Security scan completed — no issues", time: "3h ago", unread: false },
];

export default function TopNavBar() {
  const pathname = usePathname();
  const router = useRouter();
  const isDashboard = pathname.startsWith("/dashboard");
  const isCatalogue = pathname.startsWith("/catalogue");
  const { resolved, toggle, setTheme, theme } = useTheme();

  const [search, setSearch] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const helpRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
      if (helpRef.current && !helpRef.current.contains(e.target as Node)) setHelpOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchFocused(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const filteredRoutes = search.trim()
    ? SEARCH_ROUTES.filter((r) => r.label.toLowerCase().includes(search.toLowerCase()))
    : SEARCH_ROUTES;

  const unreadCount = NOTIFICATIONS.filter((n) => n.unread).length;

  const handleSelectRoute = (href: string) => {
    setSearch("");
    setSearchFocused(false);
    router.push(href);
  };

  const themeIcon = resolved === "dark" ? "light_mode" : "dark_mode";

  return (
    <header
      className="fixed top-0 w-full z-50 shadow-sm tonal-transition"
      style={{ backgroundColor: "var(--dl-nav-bg)", backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)" }}
    >
      <div className="flex justify-between items-center px-8 h-16 w-full">
        {/* Left: Brand + Env + Nav */}
        <div className="flex items-center gap-8">
          <Link href="/dashboard/teams">
            <span
              className="text-2xl font-black italic"
              style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif", color: "var(--dl-accent)" }}
            >
              DevLuminary
            </span>
          </Link>
          <EnvironmentSelector />
          <nav className="hidden md:flex gap-8 items-center h-full">
            <Link
              href="/dashboard/teams"
              className="font-bold tracking-tight transition-colors active:scale-95 duration-200"
              style={{
                fontFamily: "var(--font-manrope), Manrope, sans-serif",
                color: isDashboard ? "var(--dl-accent)" : "var(--dl-text-secondary)",
                borderBottom: isDashboard ? "2px solid var(--dl-accent)" : "2px solid transparent",
                paddingBottom: "4px",
              }}
            >
              Dashboard
            </Link>
            <Link
              href="/catalogue"
              className="font-bold tracking-tight transition-colors active:scale-95 duration-200"
              style={{
                fontFamily: "var(--font-manrope), Manrope, sans-serif",
                color: isCatalogue ? "var(--dl-accent)" : "var(--dl-text-secondary)",
                borderBottom: isCatalogue ? "2px solid var(--dl-accent)" : "2px solid transparent",
                paddingBottom: "4px",
              }}
            >
              Catalogue
            </Link>
          </nav>
        </div>

        {/* Right: Search + Actions */}
        <div className="flex items-center gap-6">
          {/* Global search */}
          <div className="hidden lg:block relative" ref={searchRef}>
            <div
              className="flex items-center px-4 py-2 rounded-xl transition-all gap-2"
              style={{ backgroundColor: "var(--dl-bg-tinted)" }}
            >
              <span className="material-symbols-outlined text-[18px]" style={{ color: "var(--dl-text-secondary)" }}>search</span>
              <input
                className="bg-transparent border-none outline-none text-sm w-48 font-medium"
                style={{ color: "var(--dl-text)" }}
                placeholder="Search systems..."
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onFocus={() => setSearchFocused(true)}
              />
              {search ? (
                <button onClick={() => setSearch("")} style={{ color: "var(--dl-text-tertiary)" }} aria-label="Clear search">
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </button>
              ) : (
                <kbd
                  className="px-1.5 py-0.5 rounded text-[10px] font-bold whitespace-nowrap pointer-events-none"
                  style={{ backgroundColor: "var(--dl-bg-elevated)", color: "var(--dl-text-tertiary)", border: "1px solid var(--dl-border-subtle)" }}
                >
                  ⌘K
                </kbd>
              )}
            </div>

            {/* Search dropdown */}
            {searchFocused && (
              <div
                className="absolute top-full mt-2 left-0 w-72 rounded-2xl shadow-xl overflow-hidden z-50"
                style={{ backgroundColor: "var(--dl-bg-elevated)", border: "1px solid var(--dl-border-subtle)" }}
              >
                <div className="px-4 py-2" style={{ borderBottom: "1px solid var(--dl-bg-tinted)" }}>
                  <p className="text-[10px] font-black uppercase tracking-widest" style={{ color: "var(--dl-text-secondary)" }}>
                    {search ? "Results" : "Navigate to"}
                  </p>
                </div>
                {filteredRoutes.length === 0 ? (
                  <p className="px-4 py-3 text-sm" style={{ color: "var(--dl-text-secondary)" }}>No results for &ldquo;{search}&rdquo;</p>
                ) : (
                  filteredRoutes.map((r) => (
                    <button
                      key={r.href}
                      onClick={() => handleSelectRoute(r.href)}
                      className="w-full flex items-center gap-3 px-4 py-3 transition-colors text-left hover:opacity-80"
                      style={{ backgroundColor: "transparent" }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "var(--dl-bg-tinted)")}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                    >
                      <span className="material-symbols-outlined text-[18px]" style={{ color: "var(--dl-accent)" }}>{r.icon}</span>
                      <span className="text-sm font-semibold" style={{ color: "var(--dl-text)" }}>{r.label}</span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Theme toggle */}
            <button
              onClick={toggle}
              className="p-2 rounded-full transition-colors"
              style={{ color: "var(--dl-text-secondary)" }}
              aria-label={`Switch to ${resolved === "dark" ? "light" : "dark"} mode`}
              title={`Switch to ${resolved === "dark" ? "light" : "dark"} mode`}
            >
              <span className="material-symbols-outlined">{themeIcon}</span>
            </button>

            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); setHelpOpen(false); }}
                className="p-2 rounded-full transition-colors relative"
                style={{ color: "var(--dl-text-secondary)" }}
                aria-label="Notifications"
              >
                <span className="material-symbols-outlined">notifications</span>
                {unreadCount > 0 && (
                  <span
                    className="absolute top-1 right-1 h-4 w-4 text-white text-[9px] font-black rounded-full flex items-center justify-center"
                    style={{ backgroundColor: "var(--dl-accent)" }}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div
                  className="absolute top-full mt-2 right-0 w-80 rounded-2xl shadow-xl overflow-hidden z-50"
                  style={{ backgroundColor: "var(--dl-bg-elevated)", border: "1px solid var(--dl-border-subtle)" }}
                >
                  <div className="px-5 py-3 flex items-center justify-between" style={{ borderBottom: "1px solid var(--dl-bg-tinted)" }}>
                    <p className="text-xs font-black uppercase tracking-widest" style={{ color: "var(--dl-text)" }}>Notifications</p>
                    <button
                      onClick={() => toast.info("All notifications marked as read")}
                      className="text-[10px] font-semibold hover:underline"
                      style={{ color: "var(--dl-accent)" }}
                    >
                      Mark all read
                    </button>
                  </div>
                  <div>
                    {NOTIFICATIONS.map((n) => (
                      <div
                        key={n.id}
                        className={`flex items-start gap-3 px-5 py-3 transition-colors cursor-pointer last:border-0`}
                        style={{
                          backgroundColor: n.unread ? "var(--dl-bg-tinted)" : "transparent",
                          borderBottom: "1px solid var(--dl-bg-tinted)",
                        }}
                      >
                        <span className={`material-symbols-outlined text-[20px] mt-0.5 flex-shrink-0 ${n.color}`}>{n.icon}</span>
                        <div className="flex-1 min-w-0">
                          <p
                            className="text-xs leading-snug"
                            style={{ color: n.unread ? "var(--dl-text)" : "var(--dl-text-secondary)", fontWeight: n.unread ? 600 : 400 }}
                          >
                            {n.title}
                          </p>
                          <p className="text-[10px] mt-0.5" style={{ color: "var(--dl-text-tertiary)" }}>{n.time}</p>
                        </div>
                        {n.unread && <span className="h-2 w-2 rounded-full flex-shrink-0 mt-1" style={{ backgroundColor: "var(--dl-accent)" }} />}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Help */}
            <div className="relative" ref={helpRef}>
              <button
                onClick={() => { setHelpOpen(!helpOpen); setNotifOpen(false); setProfileOpen(false); }}
                className="p-2 rounded-full transition-colors"
                style={{ color: "var(--dl-text-secondary)" }}
                aria-label="Help"
              >
                <span className="material-symbols-outlined">help_outline</span>
              </button>
              {helpOpen && (
                <div
                  className="absolute top-full mt-2 right-0 w-52 rounded-2xl shadow-xl overflow-hidden z-50"
                  style={{ backgroundColor: "var(--dl-bg-elevated)", border: "1px solid var(--dl-border-subtle)" }}
                >
                  {[
                    { icon: "menu_book", label: "Documentation" },
                    { icon: "school", label: "Tutorials" },
                    { icon: "support_agent", label: "Support" },
                    { icon: "keyboard", label: "Keyboard Shortcuts" },
                  ].map(({ icon, label }) => (
                    <button
                      key={label}
                      onClick={() => { toast.info(`${label} coming soon`); setHelpOpen(false); }}
                      className="w-full flex items-center gap-3 px-4 py-3 transition-colors text-left"
                      style={{ borderBottom: "1px solid var(--dl-bg-tinted)" }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "var(--dl-bg-tinted)")}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                    >
                      <span className="material-symbols-outlined text-[18px]" style={{ color: "var(--dl-accent)" }}>{icon}</span>
                      <span className="text-sm font-medium" style={{ color: "var(--dl-text)" }}>{label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Profile */}
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); setHelpOpen(false); }}
                className="h-8 w-8 rounded-full flex items-center justify-center text-white text-xs font-bold hover:scale-110 transition-transform magenta-gradient"
              >
                AR
              </button>
              {profileOpen && (
                <div
                  className="absolute top-full mt-2 right-0 w-56 rounded-2xl shadow-xl overflow-hidden z-50"
                  style={{ backgroundColor: "var(--dl-bg-elevated)", border: "1px solid var(--dl-border-subtle)" }}
                >
                  <div className="px-4 py-3" style={{ borderBottom: "1px solid var(--dl-bg-tinted)" }}>
                    <p className="text-sm font-bold" style={{ color: "var(--dl-text)" }}>Alex Raines</p>
                    <p className="text-xs" style={{ color: "var(--dl-text-secondary)" }}>alex.raines@devluminary.io</p>
                  </div>
                  {[
                    { icon: "person", label: "Profile Settings" },
                    { icon: "settings", label: "Preferences" },
                    { icon: "vpn_key", label: "API Keys" },
                  ].map(({ icon, label }) => (
                    <button
                      key={label}
                      onClick={() => { toast.info(`${label} coming soon`); setProfileOpen(false); }}
                      className="w-full flex items-center gap-3 px-4 py-3 transition-colors text-left"
                      style={{ borderBottom: "1px solid var(--dl-bg-tinted)" }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "var(--dl-bg-tinted)")}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                    >
                      <span className="material-symbols-outlined text-[18px]" style={{ color: "var(--dl-accent)" }}>{icon}</span>
                      <span className="text-sm font-medium" style={{ color: "var(--dl-text)" }}>{label}</span>
                    </button>
                  ))}
                  <button
                    onClick={() => toast.info("Sign out coming soon")}
                    className="w-full flex items-center gap-3 px-4 py-3 transition-colors text-left"
                    style={{ color: "var(--dl-error)" }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "var(--dl-bg-tinted)")}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                  >
                    <span className="material-symbols-outlined text-[18px]">logout</span>
                    <span className="text-sm font-medium">Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {/* Bottom accent line */}
      <div className="h-1" style={{ background: `linear-gradient(to bottom, var(--dl-bg-tinted), transparent)` }} />
    </header>
  );
}
