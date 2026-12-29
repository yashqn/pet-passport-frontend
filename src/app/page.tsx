"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth-provider";
import { PetAvatar } from "@/components/pet-avatar";

const EXAMPLE_VACCINES = [
  { name: "Rabies", due: "Next due Jan 2027", date: "14 JAN 26", vet: "DR. RAO", alt: false },
  { name: "DHPPi", due: "Next due Mar 2027", date: "2 MAR 26", vet: "DR. RAO", alt: true },
  { name: "Leptospirosis", due: "Next due Sep 2027", date: "8 SEP 26", vet: "DR. RAO", alt: false },
];

export default function HomePage() {
  const { user, isVet } = useAuth();
  const router = useRouter();
  const [lookupCode, setLookupCode] = useState("");

  function handleLookup(e: FormEvent) {
    e.preventDefault();
    const clean = lookupCode.trim().toUpperCase();
    if (!clean) return;
    router.push(`/p/${encodeURIComponent(clean)}`);
  }

  return (
    <div>
      {/* Hero Section */}
      <section style={{ padding: "54px 0 42px" }}>
        <div className="container hero-grid">
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <span className="pill pill-green">🐾 Digital Pet Passport</span>
              <span className="pill pill-neutral">100% Cloudflare Edge</span>
            </div>

            <h1
              style={{
                fontSize: "clamp(2.2rem, 4.4vw, 3.35rem)",
                lineHeight: 1.07,
                letterSpacing: "-0.035em",
                margin: 0,
                fontWeight: 800,
              }}
            >
              Your pet&apos;s everyday care, in one place.
            </h1>

            <p
              style={{
                margin: 0,
                fontSize: "1.08rem",
                lineHeight: 1.6,
                color: "var(--ink-muted)",
                maxWidth: 520,
              }}
            >
              Keep vaccination stamps, medication schedules, private lab documents, travel
              readiness, and a scannable collar QR passport together. No vet account needed — and
              works offline when signal drops.
            </p>

            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", paddingTop: 4 }}>
              {user ? (
                <>
                  <Link href={isVet ? "/vet" : "/dashboard"} className="btn btn-primary">
                    {isVet ? "Open Vet Portal" : "Open My Pet Passports"}
                  </Link>
                  <Link href="/clinics" className="btn btn-outline">
                    Browse Verified Clinics
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/register?role=parent" className="btn btn-primary">
                    Start as a pet parent
                  </Link>
                  <Link href="/register?role=vet" className="btn btn-outline">
                    I&apos;m a vet
                  </Link>
                </>
              )}
            </div>

            <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--ink-muted)" }}>
              Sign in with email, username, or Google — protected by Cloudflare Turnstile &amp;
              encrypted edge storage.
            </p>

            {/* Instant Public QR / Passport Lookup */}
            <form
              onSubmit={handleLookup}
              className="card-subtle"
              style={{
                display: "flex",
                gap: 8,
                alignItems: "center",
                padding: 10,
                maxWidth: 460,
                marginTop: 6,
              }}
            >
              <input
                className="input"
                style={{ border: "none", background: "transparent", padding: "6px 8px" }}
                placeholder="Scan or enter Passport ID (e.g. PP-2026-XXXXXX)"
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value)}
              />
              <button type="submit" className="btn btn-soft btn-sm">
                Verify
              </button>
            </form>
          </div>

          {/* Signature Example Health Passport Card */}
          <div className="card" style={{ padding: 22 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 16,
              }}
            >
              <span style={{ fontWeight: 700, fontSize: "0.95rem" }}>Health passport</span>
              <span className="pill pill-neutral">Example</span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
              <PetAvatar species="dog" name="Biscuit" size={62} />
              <div>
                <div style={{ fontSize: "1.35rem", fontWeight: 800, letterSpacing: "-0.02em" }}>
                  Biscuit
                </div>
                <div style={{ color: "var(--ink-muted)", fontSize: "0.92rem" }}>
                  Beagle, 3 years · PP-2026-4417B8
                </div>
              </div>
            </div>

            <div
              className="grid-2"
              style={{
                gap: 10,
                padding: "12px 14px",
                borderRadius: 14,
                background: "var(--surface-2)",
                border: "1px solid var(--line)",
                marginBottom: 16,
                fontSize: "0.86rem",
              }}
            >
              <div>
                <div style={{ color: "var(--ink-muted)", fontSize: "0.76rem" }}>Weight</div>
                <div style={{ fontWeight: 700 }}>12.4 kg</div>
              </div>
              <div>
                <div style={{ color: "var(--ink-muted)", fontSize: "0.76rem" }}>Microchip</div>
                <div style={{ fontWeight: 700 }}>ends 4417 (ISO-15)</div>
              </div>
              <div>
                <div style={{ color: "var(--ink-muted)", fontSize: "0.76rem" }}>Allergies</div>
                <div style={{ fontWeight: 700, color: "var(--danger-ink)" }}>Chicken</div>
              </div>
              <div>
                <div style={{ color: "var(--ink-muted)", fontSize: "0.76rem" }}>Vet</div>
                <div style={{ fontWeight: 700 }}>Dr. Anita Rao</div>
              </div>
            </div>

            <div
              className="card-subtle"
              style={{ display: "flex", flexDirection: "column", gap: 12, padding: 14 }}
            >
              <div
                style={{
                  fontSize: "0.82rem",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  color: "var(--ink-muted)",
                }}
              >
                Vaccinations
              </div>

              {EXAMPLE_VACCINES.map((v) => (
                <div
                  key={v.name}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 12,
                    paddingBottom: 10,
                    borderBottom: "1px solid var(--line)",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "0.96rem" }}>{v.name}</div>
                    <div style={{ fontSize: "0.82rem", color: "var(--ink-muted)" }}>{v.due}</div>
                  </div>
                  <div className={`vet-stamp${v.alt ? " vet-stamp-alt" : ""}`}>
                    <span>{v.date}</span>
                    <span>{v.vet}</span>
                  </div>
                </div>
              ))}

              <div className="pill pill-amber" style={{ width: "100%", borderRadius: 10, padding: "8px 12px" }}>
                ● Deworming due in 2 weeks
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* For Pet Parents & For Vets Columns */}
      <section style={{ padding: "36px 0", borderTop: "1px solid var(--line)" }}>
        <div className="container grid-2">
          <div className="card" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <h2 style={{ margin: 0, fontSize: "1.45rem", letterSpacing: "-0.02em" }}>
              For pet parents
            </h2>
            <div>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>📋 One record per pet</div>
              <p style={{ margin: 0, color: "var(--ink-muted)", lineHeight: 1.55 }}>
                Keep vaccination history, weights, allergies, and notes for each pet. Store lab
                reports, X-rays, and prescriptions privately in your R2 Health Vault.
              </p>
            </div>
            <div>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>🗓️ Keep up with care</div>
              <p style={{ margin: 0, color: "var(--ink-muted)", lineHeight: 1.55 }}>
                See upcoming vaccine boosters and recurring medication, flea/tick, or deworming
                schedules with one-tap dose logging.
              </p>
            </div>
            <div>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>✈️ Works without signal</div>
              <p style={{ margin: 0, color: "var(--ink-muted)", lineHeight: 1.55 }}>
                Save a copy of the Health Passport directly to your device while online so you can
                show verified stamps at any clinic or airport without signal.
              </p>
            </div>
          </div>

          <div className="card" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <h2 style={{ margin: 0, fontSize: "1.45rem", letterSpacing: "-0.02em" }}>
              For vets and clinics
            </h2>
            <div>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>🔒 Your patients only</div>
              <p style={{ margin: 0, color: "var(--ink-muted)", lineHeight: 1.55 }}>
                Scoped patient privacy enforced at the database layer — see only the pets whose
                parents booked with you or granted access, and no one else&apos;s.
              </p>
            </div>
            <div>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>🩺 Notes &amp; ink stamps during the visit</div>
              <p style={{ margin: 0, color: "var(--ink-muted)", lineHeight: 1.55 }}>
                Add a diagnosis, weight, official green vaccine stamp, or Fit-to-Fly certificate and
                the parent sees it immediately.
              </p>
            </div>
            <div>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>💬 Real-time messages with context</div>
              <p style={{ margin: 0, color: "var(--ink-muted)", lineHeight: 1.55 }}>
                Reply to parents over live Durable Object WebSockets and share clinical visit notes
                as structured cards right inside the conversation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Essential Pet Passport Extras */}
      <section style={{ padding: "36px 0", borderTop: "1px solid var(--line)" }}>
        <div className="container">
          <h2 style={{ margin: "0 0 8px", fontSize: "1.55rem", letterSpacing: "-0.02em" }}>
            Built for real-world pet travel &amp; emergencies
          </h2>
          <p style={{ margin: "0 0 22px", color: "var(--ink-muted)" }}>
            Everything essential for a complete digital Pet Passport, powered by Cloudflare D1, R2,
            and Durable Objects.
          </p>

          <div className="grid-3">
            <div className="card-subtle">
              <div className="pill pill-green" style={{ marginBottom: 10 }}>
                ✈️ Travel Readiness
              </div>
              <h3 style={{ margin: "0 0 6px", fontSize: "1.05rem" }}>
                Fit-to-Fly &amp; Airline Readiness
              </h3>
              <p style={{ margin: 0, color: "var(--ink-muted)", fontSize: "0.9rem", lineHeight: 1.55 }}>
                Automated checks for ISO 15-digit microchip, 21-day Rabies window, and deworming
                before Domestic India, EU/UK, USA, UAE, or Singapore trips — plus verifiable vet
                certificate codes.
              </p>
            </div>

            <div className="card-subtle">
              <div className="pill pill-danger" style={{ marginBottom: 10 }}>
                🚨 Lost Pet SOS QR
              </div>
              <h3 style={{ margin: "0 0 6px", fontSize: "1.05rem" }}>
                Collar QR Tag &amp; Sightings
              </h3>
              <p style={{ margin: 0, color: "var(--ink-muted)", fontSize: "0.9rem", lineHeight: 1.55 }}>
                Print your pet&apos;s Passport QR for their collar tag. One tap activates Lost Pet
                SOS mode so anyone who scans can call you or submit a live sighting report.
              </p>
            </div>

            <div className="card-subtle">
              <div className="pill pill-amber" style={{ marginBottom: 10 }}>
                📈 Weight &amp; R2 Vault
              </div>
              <h3 style={{ margin: "0 0 6px", fontSize: "1.05rem" }}>
                Vitals Timeline &amp; Private Vault
              </h3>
              <p style={{ margin: 0, color: "var(--ink-muted)", fontSize: "0.9rem", lineHeight: 1.55 }}>
                Track weight trends, temperature, and Body Condition Score over time alongside
                encrypted-at-rest PDFs, blood work, and insurance policies in Cloudflare R2.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How the passport fills in */}
      <section style={{ padding: "36px 0", borderTop: "1px solid var(--line)" }}>
        <div className="container">
          <h2 style={{ margin: "0 0 20px", fontSize: "1.55rem", letterSpacing: "-0.02em" }}>
            How the passport fills in
          </h2>
          <div className="grid-3">
            {[
              {
                num: "1",
                title: "Add your pet",
                body: "Start a profile for each pet so their records, allergies, microchip, and reminders stay separate.",
              },
              {
                num: "2",
                title: "Record a vaccination",
                body: "Copy a dose from the paper card with its next due date — or let your verified vet apply an official green ink stamp.",
              },
              {
                num: "3",
                title: "Save their Health Passport",
                body: "Open it anytime for quick clinic check-ins, share the QR code, or save an offline copy to your phone.",
              },
            ].map((step) => (
              <div key={step.num} className="card">
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 999,
                    background: "var(--accent-soft)",
                    color: "var(--accent)",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 800,
                    marginBottom: 12,
                  }}
                >
                  {step.num}
                </div>
                <h3 style={{ margin: "0 0 6px", fontSize: "1.06rem" }}>{step.title}</h3>
                <p style={{ margin: 0, color: "var(--ink-muted)", fontSize: "0.92rem", lineHeight: 1.55 }}>
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section style={{ padding: "24px 0 12px" }}>
        <div className="container">
          <div
            className="card"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 16,
              padding: 28,
            }}
          >
            <div>
              <h2 style={{ margin: "0 0 6px", fontSize: "1.55rem", letterSpacing: "-0.02em" }}>
                Start your pet&apos;s passport
              </h2>
              <p style={{ margin: 0, color: "var(--ink-muted)" }}>
                Add your first pet and its vaccine history in under two minutes.
              </p>
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Link href="/register?role=parent" className="btn btn-primary">
                Create free account
              </Link>
              <Link href="/lost-pets" className="btn btn-outline">
                View Lost Pet SOS Board
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
