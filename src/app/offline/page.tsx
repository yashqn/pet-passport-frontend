"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  formatAgeFromDob,
  formatMonthYear,
  formatStampDate,
  PetAvatar,
} from "@/components/pet-avatar";
import { readOfflinePassports, removeOfflinePassportSnapshot } from "@/lib/api";
import type { OfflinePassportSnapshot } from "@/lib/types";

export default function OfflinePassportsPage() {
  const [snapshots, setSnapshots] = useState<OfflinePassportSnapshot[]>([]);

  useEffect(() => {
    setSnapshots(readOfflinePassports());
  }, []);

  return (
    <div className="container" style={{ padding: "32px 20px" }}>
      <div style={{ marginBottom: 24 }}>
        <span className="pill pill-green" style={{ marginBottom: 8 }}>✈️ Works Without Signal</span>
        <h1 style={{ margin: "0 0 6px", fontSize: "1.9rem", letterSpacing: "-0.03em" }}>
          Offline Health Passports on This Device
        </h1>
        <p style={{ margin: 0, color: "var(--ink-muted)" }}>
          Saved locally in your browser so you can show verified vaccination stamps, microchip ID,
          allergies, and emergency info even in airplane mode or clinic basements.
        </p>
      </div>

      {snapshots.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "48px 24px" }}>
          <h2 style={{ marginTop: 0 }}>No offline copies saved yet</h2>
          <p style={{ color: "var(--ink-muted)", maxWidth: 440, margin: "0 auto 18px" }}>
            Open any pet&apos;s Health Passport and tap <strong>Save Offline Copy</strong> to store
            an instant offline snapshot on this device.
          </p>
          <Link href="/dashboard" className="btn btn-primary">
            Open My Pets
          </Link>
        </div>
      ) : (
        <div className="grid-2">
          {snapshots.map((snap) => (
            <div key={snap.pet.id} className="card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <span className="pill pill-green">{snap.pet.passportCode}</span>
                <span style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>
                  Saved {new Date(snap.savedAt).toLocaleString()}
                </span>
              </div>

              <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                <PetAvatar species={snap.pet.species} name={snap.pet.name} avatarUrl={snap.pet.avatarUrl} size={60} />
                <div>
                  <h2 style={{ margin: 0, fontSize: "1.3rem" }}>{snap.pet.name}</h2>
                  <div style={{ fontSize: "0.86rem", color: "var(--ink-muted)" }}>
                    {snap.pet.breed}
                    {snap.pet.dob ? `, ${formatAgeFromDob(snap.pet.dob)}` : ""} ·{" "}
                    {snap.pet.weightKg ? `${snap.pet.weightKg} kg` : "Weight —"}
                  </div>
                  <div style={{ fontSize: "0.82rem", color: "var(--ink-muted)" }}>
                    Microchip: {snap.pet.microchipNumber || "—"} · Allergies:{" "}
                    {snap.pet.allergies.length ? snap.pet.allergies.join(", ") : "None"}
                  </div>
                </div>
              </div>

              <div className="card-subtle" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <strong style={{ fontSize: "0.82rem", textTransform: "uppercase", color: "var(--ink-muted)" }}>
                  Vaccinations ({snap.vaccinations.length})
                </strong>
                {snap.vaccinations.map((v, idx) => (
                  <div key={v.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{v.vaccineName}</div>
                      <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>
                        {v.nextDueDate ? `Next due ${formatMonthYear(v.nextDueDate)}` : v.administeredDate}
                      </div>
                    </div>
                    <div
                      className={`vet-stamp${idx % 2 === 1 ? " vet-stamp-alt" : ""}${
                        v.verifiedByVetId ? "" : " vet-stamp-unverified"
                      }`}
                    >
                      <span>{formatStampDate(v.administeredDate)}</span>
                      <span>{v.stampName ?? (v.vetName || "LOGGED")}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()}>
                  🖨️ Print Passport
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => {
                    removeOfflinePassportSnapshot(snap.pet.id);
                    setSnapshots(readOfflinePassports());
                  }}
                >
                  Remove Offline Copy
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
