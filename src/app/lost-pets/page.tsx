"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PetAvatar } from "@/components/pet-avatar";
import { fetchLostPetsBoard } from "@/lib/api";

type LostPetItem = Awaited<ReturnType<typeof fetchLostPetsBoard>>["lostPets"][number];

export default function LostPetsPage() {
  const [items, setItems] = useState<LostPetItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void fetchLostPetsBoard()
      .then((res) => setItems(res.lostPets))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container" style={{ padding: "32px 20px" }}>
      <div style={{ marginBottom: 24 }}>
        <span className="pill pill-danger" style={{ marginBottom: 8 }}>🚨 Community Reunification Network</span>
        <h1 style={{ margin: "0 0 6px", fontSize: "1.9rem", letterSpacing: "-0.03em" }}>
          Lost Pet SOS Board
        </h1>
        <p style={{ margin: 0, color: "var(--ink-muted)" }}>
          Spotted a missing pet? Open their QR Passport to call their family or submit a live
          sighting report.
        </p>
      </div>

      {loading ? (
        <div className="card-subtle">Loading Lost Pet SOS alerts…</div>
      ) : items.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "48px 24px" }}>
          <div style={{ fontSize: "2.4rem", marginBottom: 8 }}>💚</div>
          <h2 style={{ margin: "0 0 6px" }}>All pets are currently safe at home</h2>
          <p style={{ color: "var(--ink-muted)", maxWidth: 460, margin: "0 auto" }}>
            When a pet parent activates Lost Pet SOS mode on their pet&apos;s Passport, it appears
            here immediately with their collar QR details and sighting form.
          </p>
        </div>
      ) : (
        <div className="grid-2">
          {items.map((p) => (
            <div key={p.id} className="card" style={{ borderColor: "var(--danger-border)", display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                <PetAvatar species={p.species} name={p.name} avatarUrl={p.avatarUrl} size={64} />
                <div>
                  <span className="pill pill-danger" style={{ marginBottom: 4 }}>🚨 MISSING</span>
                  <h2 style={{ margin: 0, fontSize: "1.3rem" }}>{p.name}</h2>
                  <div style={{ fontSize: "0.86rem", color: "var(--ink-muted)" }}>
                    {p.breed} {p.city ? `· ${p.city}` : ""}
                  </div>
                </div>
              </div>
              {p.lostLastSeen && <div><strong>Last seen:</strong> {p.lostLastSeen}</div>}
              {p.lostNotes && <p style={{ margin: 0, color: "var(--ink-muted)", fontSize: "0.9rem" }}>{p.lostNotes}</p>}
              {p.lostReward && <div className="pill pill-amber" style={{ alignSelf: "flex-start" }}>Reward: {p.lostReward}</div>}
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Link href={`/p/${p.passportCode}`} className="btn btn-primary btn-sm">
                  📍 Report Sighting / Open Passport
                </Link>
                {p.contactPhone && (
                  <a href={`tel:${p.contactPhone}`} className="btn btn-outline btn-sm">
                    📞 {p.contactPhone}
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
