"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth-provider";
import { PetAvatar } from "@/components/pet-avatar";

interface ExamplePet {
  id: string;
  label: string;
  name: string;
  species: string;
  subtitle: string;
  weight: string;
  microchip: string;
  allergies: string;
  vet: string;
  travelScore: number;
  vaccines: Array<{ name: string; due: string; date: string; vet: string; alt: boolean }>;
  alert: string;
}

const EXAMPLE_PETS: ExamplePet[] = [
  {
    id: "biscuit",
    label: "🐶 Biscuit",
    name: "Biscuit",
    species: "dog",
    subtitle: "Beagle, 3 years · PP-2026-4417B8",
    weight: "12.4 kg",
    microchip: "ends 4417 (ISO-15)",
    allergies: "Chicken",
    vet: "Dr. Anita Rao",
    travelScore: 100,
    vaccines: [
      { name: "Rabies", due: "Next due Jan 2027", date: "14 JAN 26", vet: "DR. RAO", alt: false },
      { name: "DHPPi", due: "Next due Mar 2027", date: "2 MAR 26", vet: "DR. RAO", alt: true },
      { name: "Leptospirosis", due: "Next due Sep 2027", date: "8 SEP 26", vet: "DR. RAO", alt: false },
    ],
    alert: "Deworming due in 2 weeks",
  },
  {
    id: "mochi",
    label: "🐱 Mochi",
    name: "Mochi",
    species: "cat",
    subtitle: "Scottish Fold, 2 years · PP-2026-8821C4",
    weight: "4.2 kg",
    microchip: "ends 8821 (ISO-15)",
    allergies: "None known",
    vet: "Dr. Priya Nair",
    travelScore: 100,
    vaccines: [
      { name: "FVRCP (Core)", due: "Next due Feb 2027", date: "11 FEB 26", vet: "DR. NAIR", alt: false },
      { name: "Rabies (Purevax)", due: "Next due May 2027", date: "19 MAY 26", vet: "DR. NAIR", alt: true },
      { name: "FeLV Booster", due: "Next due Aug 2027", date: "4 AUG 26", vet: "DR. NAIR", alt: false },
    ],
    alert: "Monthly spot-on flea care due in 5 days",
  },
  {
    id: "kiwi",
    label: "🦜 Kiwi",
    name: "Kiwi",
    species: "bird",
    subtitle: "Sun Conure, 4 years · PP-2026-3109A2",
    weight: "0.12 kg",
    microchip: "Band #IN-3109",
    allergies: "Avocado, Aerosols",
    vet: "Dr. Vikram Mehta",
    travelScore: 67,
    vaccines: [
      { name: "Avian Wellness Panel", due: "Next check Oct 2027", date: "12 OCT 26", vet: "DR. MEHTA", alt: false },
      { name: "Polyomavirus Screen", due: "Cleared · Annual", date: "12 OCT 26", vet: "DR. MEHTA", alt: true },
    ],
    alert: "Beak & nail wellness trim due in 3 weeks",
  },
];

export default function HomePage() {
  const { user, isVet } = useAuth();
  const router = useRouter();
  const [lookupCode, setLookupCode] = useState("");
  const [activePetId, setActivePetId] = useState("biscuit");

  const activePet = EXAMPLE_PETS.find((p) => p.id === activePetId) ?? EXAMPLE_PETS[0]!;

  function handleLookup(e: FormEvent) {
    e.preventDefault();
    const clean = lookupCode.trim().toUpperCase();
    if (!clean) return;
    router.push(`/p/${encodeURIComponent(clean)}`);
  }

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <span className="pill pill-green">🐾 Official Digital Pet Passport</span>
              <span className="pill pill-neutral">✈️ Offline &amp; Travel Ready</span>
            </div>

            <h1
              style={{
                fontSize: "clamp(2.25rem, 4.5vw, 3.45rem)",
                lineHeight: 1.06,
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
                lineHeight: 1.62,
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
              Sign in with email, username, or Google — private, secure, and always ready for your
              next clinic visit.
            </p>

            {/* Instant Public QR / Passport Lookup */}
            <form
              onSubmit={handleLookup}
              className="card-subtle"
              style={{
                display: "flex",
                gap: 8,
                alignItems: "center",
                padding: "8px 10px",
                maxWidth: 470,
                marginTop: 4,
              }}
            >
              <span style={{ paddingLeft: 6, fontSize: "1rem" }} aria-hidden="true">
                🔎
              </span>
              <input
                className="input"
                style={{ border: "none", background: "transparent", padding: "6px 6px" }}
                placeholder="Enter Passport ID (e.g. PP-2026-XXXXXX)"
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value)}
              />
              <button type="submit" className="btn btn-soft btn-sm">
                Verify
              </button>
            </form>
          </div>

          {/* Interactive Example Health Passport Card */}
          <div className="card" style={{ padding: 22 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 10,
                flexWrap: "wrap",
                marginBottom: 16,
              }}
            >
              <span style={{ fontWeight: 700, fontSize: "0.95rem" }}>Health passport</span>
              <div className="pet-switcher" role="tablist" aria-label="Preview example pet passports">
                {EXAMPLE_PETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    role="tab"
                    aria-selected={activePet.id === p.id}
                    className={`pet-switch-btn${activePet.id === p.id ? " active" : ""}`}
                    onClick={() => setActivePetId(p.id)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
              <PetAvatar species={activePet.species} name={activePet.name} size={62} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: "1.35rem", fontWeight: 800, letterSpacing: "-0.02em" }}>
                  {activePet.name}
                </div>
                <div style={{ color: "var(--ink-muted)", fontSize: "0.88rem" }}>
                  {activePet.subtitle}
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
                marginBottom: 14,
                fontSize: "0.86rem",
              }}
            >
              <div>
                <div style={{ color: "var(--ink-muted)", fontSize: "0.75rem" }}>Weight</div>
                <div style={{ fontWeight: 700 }}>{activePet.weight}</div>
              </div>
              <div>
                <div style={{ color: "var(--ink-muted)", fontSize: "0.75rem" }}>Microchip / ID</div>
                <div style={{ fontWeight: 700 }}>{activePet.microchip}</div>
              </div>
              <div>
                <div style={{ color: "var(--ink-muted)", fontSize: "0.75rem" }}>Allergies</div>
                <div
                  style={{
                    fontWeight: 700,
                    color: activePet.allergies === "None known" ? undefined : "var(--danger-ink)",
                  }}
                >
                  {activePet.allergies}
                </div>
              </div>
              <div>
                <div style={{ color: "var(--ink-muted)", fontSize: "0.75rem" }}>Primary Vet</div>
                <div style={{ fontWeight: 700 }}>{activePet.vet}</div>
              </div>
            </div>

            {/* Mini Travel Readiness Bar */}
            <div style={{ marginBottom: 14 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "0.78rem",
                  marginBottom: 5,
                }}
              >
                <span style={{ color: "var(--ink-muted)", fontWeight: 600 }}>✈️ Travel Readiness</span>
                <span style={{ fontWeight: 700, color: "var(--stamp-ink)" }}>
                  {activePet.travelScore}% Ready
                </span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${activePet.travelScore}%` }} />
              </div>
            </div>

            <div
              className="card-subtle"
              style={{ display: "flex", flexDirection: "column", gap: 11, padding: 14 }}
            >
              <div
                style={{
                  fontSize: "0.8rem",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  color: "var(--ink-muted)",
                }}
              >
                Vaccinations &amp; Clinical Stamps
              </div>

              {activePet.vaccines.map((v) => (
                <div
                  key={v.name}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 12,
                    paddingBottom: 9,
                    borderBottom: "1px solid var(--line)",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "0.94rem" }}>{v.name}</div>
                    <div style={{ fontSize: "0.8rem", color: "var(--ink-muted)" }}>{v.due}</div>
                  </div>
                  <div className={`vet-stamp${v.alt ? " vet-stamp-alt" : ""}`}>
                    <span>{v.date}</span>
                    <span>{v.vet}</span>
                  </div>
                </div>
              ))}

              <div className="pill pill-amber" style={{ width: "100%", borderRadius: 10, padding: "8px 12px" }}>
                ● {activePet.alert}
              </div>
            </div>
          </div>
        </div>

        {/* Trust & Capabilities Ribbon */}
        <div className="container" style={{ marginTop: 34 }}>
          <div className="trust-ribbon">
            <span>✓ Vet-Verified Ink Stamps</span>
            <span>✈️ Offline Passport Copies</span>
            <span>📱 Collar QR Lost Pet SOS</span>
            <span>🔒 Private Health Vault</span>
            <span>🌍 Domestic &amp; International Travel Ready</span>
          </div>
        </div>
      </section>

      {/* For Pet Parents & For Vets Columns */}
      <section style={{ padding: "36px 0", borderTop: "1px solid var(--line)" }}>
        <div className="container grid-2">
          <div className="card card-interactive" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <h2 style={{ margin: 0, fontSize: "1.45rem", letterSpacing: "-0.02em" }}>
              For pet parents
            </h2>
            <div>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>📋 One record per pet</div>
              <p style={{ margin: 0, color: "var(--ink-muted)", lineHeight: 1.55 }}>
                Keep vaccination history, weights, allergies, and notes for each pet. Store lab
                reports, X-rays, and prescriptions privately in your Health Vault.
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

          <div className="card card-interactive" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <h2 style={{ margin: 0, fontSize: "1.45rem", letterSpacing: "-0.02em" }}>
              For vets and clinics
            </h2>
            <div>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>🔒 Your patients only</div>
              <p style={{ margin: 0, color: "var(--ink-muted)", lineHeight: 1.55 }}>
                Strict patient privacy — see only the pets whose parents booked with you or granted
                access, and no one else&apos;s.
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
                Reply to parents in real time and share clinical visit notes as structured cards
                right inside the conversation.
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
            Everything you need for clinic visits, domestic or international pet travel, and
            emergency reunifications.
          </p>

          <div className="grid-3">
            <div className="card card-interactive">
              <div className="pill pill-green" style={{ marginBottom: 10 }}>
                ✈️ Travel Readiness
              </div>
              <h3 style={{ margin: "0 0 6px", fontSize: "1.05rem" }}>
                Fit-to-Fly &amp; Airline Readiness
              </h3>
              <p style={{ margin: "0 0 12px", color: "var(--ink-muted)", fontSize: "0.9rem", lineHeight: 1.55 }}>
                Automated checks for ISO 15-digit microchip, 21-day Rabies window, and deworming
                before flights — plus verifiable vet Fit-to-Fly certificate codes.
              </p>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {["🇮🇳 India", "🇪🇺 EU/UK", "🇺🇸 USA", "🇦🇪 UAE", "🇸🇬 SG"].map((r) => (
                  <span key={r} className="pill pill-neutral" style={{ fontSize: "0.72rem" }}>
                    {r}
                  </span>
                ))}
              </div>
            </div>

            <div className="card card-interactive">
              <div className="pill pill-danger" style={{ marginBottom: 10 }}>
                <span className="pulse-dot" /> Lost Pet SOS QR
              </div>
              <h3 style={{ margin: "0 0 6px", fontSize: "1.05rem" }}>
                Collar QR Tag &amp; Sightings
              </h3>
              <p style={{ margin: 0, color: "var(--ink-muted)", fontSize: "0.9rem", lineHeight: 1.55 }}>
                Download &amp; print your pet&apos;s Passport QR for their collar tag. One tap
                activates Lost Pet SOS mode so anyone who scans can call you or submit a live
                sighting report.
              </p>
            </div>

            <div className="card card-interactive">
              <div className="pill pill-amber" style={{ marginBottom: 10 }}>
                📈 Weight &amp; Health Vault
              </div>
              <h3 style={{ margin: "0 0 6px", fontSize: "1.05rem" }}>
                Vitals Timeline &amp; Private Vault
              </h3>
              <p style={{ margin: 0, color: "var(--ink-muted)", fontSize: "0.9rem", lineHeight: 1.55 }}>
                Track weight trends, temperature, and Body Condition Score over time alongside
                private PDFs, blood work, prescriptions, and pet insurance policies.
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
                body: "Open it anytime for quick clinic check-ins, download the collar QR tag, or save an offline copy to your phone.",
              },
            ].map((step) => (
              <div key={step.num} className="card card-interactive">
                <div
                  style={{
                    width: 34,
                    height: 34,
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
