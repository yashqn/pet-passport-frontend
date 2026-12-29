"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useAuth } from "./auth-provider";
import { SplashIntro, triggerReplayIntro } from "./splash-intro";

function PawIcon({ size = 19 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="6.5" cy="9.5" r="2.1" />
      <circle cx="10.2" cy="6.2" r="2.1" />
      <circle cx="14.5" cy="6.4" r="2.1" />
      <circle cx="17.8" cy="9.8" r="2.1" />
      <path d="M12 10.5c-3.1 0-5.8 2.6-5.8 5.4 0 1.9 1.4 3.1 3.2 3.1 1.1 0 1.8-.4 2.6-.4s1.5.4 2.6.4c1.8 0 3.2-1.2 3.2-3.1 0-2.8-2.7-5.4-5.8-5.4z" />
    </svg>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  const { user, theme, toggleTheme, logout, isVet } = useAuth();
  const pathname = usePathname() || "/";
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const sync = () => setIsOffline(!window.navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  const navItems = [
    ...(user
      ? [
          { href: "/dashboard", label: "My Pets" },
          ...(isVet ? [{ href: "/vet", label: "Vet Portal" }] : []),
          { href: "/clinics", label: "Clinics" },
          { href: "/messages", label: "Messages" },
          { href: "/offline", label: "Offline" },
          { href: "/lost-pets", label: "Lost SOS" },
        ]
      : [
          { href: "/clinics", label: "Clinics" },
          { href: "/lost-pets", label: "Lost Pet SOS" },
          { href: "/offline", label: "Offline Passport" },
        ]),
  ];

  const bottomTabs = [
    { href: user ? (isVet ? "/vet" : "/dashboard") : "/", icon: "🐾", label: user ? (isVet ? "Patients" : "Pets") : "Home" },
    { href: "/clinics", icon: "🏥", label: "Clinics" },
    { href: user ? "/messages" : "/register", icon: user ? "💬" : "✨", label: user ? "Chat" : "Start" },
    { href: "/lost-pets", icon: "🚨", label: "SOS" },
    { href: "/offline", icon: "✈️", label: "Offline" },
  ];

  async function handleLogout() {
    await logout();
    router.push("/");
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <SplashIntro />

      {isOffline && (
        <div className="offline-banner no-print" role="status">
          <span>✈️ You&apos;re offline — your saved Health Passports are still ready to view.</span>
          <Link href="/offline" className="btn btn-soft btn-sm">
            Open Offline Passports →
          </Link>
        </div>
      )}

      <header className="site-header">
        <div className="container header-inner">
          <Link href="/" className="brand-link">
            <span className="paw-badge">
              <PawIcon />
            </span>
            <span>PetCare Hub</span>
          </Link>

          <nav className="nav-links" aria-label="Main navigation">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-link${pathname.startsWith(item.href) ? " active" : ""}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            >
              {theme === "dark" ? "☀️" : "🌙"}
            </button>

            {user ? (
              <>
                <Link href={isVet ? "/vet" : "/dashboard"} className="btn btn-soft btn-sm">
                  {user.displayName.split(" ")[0]}
                  {user.isVerified && user.accountType === "vet" ? " ✓" : ""}
                </Link>
                <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                  Sign out
                </button>
              </>
            ) : (
              <Link href="/login" className="btn btn-primary btn-sm">
                Sign in
              </Link>
            )}

            <button
              type="button"
              className="icon-btn"
              style={{ display: "inline-flex" }}
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              ☰
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div
            className="container"
            style={{
              paddingBottom: 14,
              display: "flex",
              flexWrap: "wrap",
              gap: 8,
              borderTop: "1px solid var(--line)",
              paddingTop: 12,
            }}
          >
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="btn btn-outline btn-sm"
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            {user && !isVet && (
              <Link
                href="/vet"
                className="btn btn-outline btn-sm"
                onClick={() => setMobileOpen(false)}
              >
                Vet Mode
              </Link>
            )}
          </div>
        )}
      </header>

      <main style={{ flex: 1 }}>{children}</main>

      <footer
        className="site-footer"
        style={{
          borderTop: "1px solid var(--line)",
          padding: "26px 0",
          marginTop: 56,
          color: "var(--ink-muted)",
          fontSize: "0.86rem",
        }}
      >
        <div
          className="container"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span className="paw-badge" style={{ width: 26, height: 26, borderRadius: 8 }}>
              <PawIcon size={14} />
            </span>
            <span>PetCare Hub · Everyday pet care, digital Health Passports &amp; clinic visits</span>
          </div>
          <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
            <Link href="/clinics">Verified Clinics</Link>
            <Link href="/lost-pets">Lost Pet SOS</Link>
            <Link href="/offline">Offline Mode</Link>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={triggerReplayIntro}
            >
              ▶ Replay Intro
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar for One-Handed Clinic & Travel Use */}
      <nav className="mobile-bottom-nav no-print" aria-label="Mobile quick navigation">
        {bottomTabs.map((t) => {
          const isActive = t.href === "/" ? pathname === "/" : pathname.startsWith(t.href);
          return (
            <Link
              key={t.href}
              href={t.href}
              className={`mobile-bottom-item${isActive ? " active" : ""}`}
            >
              <span style={{ fontSize: "1.1rem", lineHeight: 1 }}>{t.icon}</span>
              <span>{t.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
