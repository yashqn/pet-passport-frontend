"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  formatAgeFromDob,
  formatMonthYear,
  formatStampDate,
  PetAvatar,
} from "@/components/pet-avatar";
import { fetchPublicPassport, submitLostSighting } from "@/lib/api";

type PublicPassportData = Awaited<ReturnType<typeof fetchPublicPassport>>["passport"];

export default function PublicPassportPage() {
  const params = useParams<{ code: string }>();
  const code = params?.code ?? "";
  const [passport, setPassport] = useState<PublicPassportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Sighting form
  const [reporterName, setReporterName] = useState("");
  const [reporterPhone, setReporterPhone] = useState("");
  const [locationText, setLocationText] = useState("");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!code) return;
    setLoading(true);
    try {
      const res = await fetchPublicPassport(code);
      setPassport(res.passport);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Passport not found or private.");
    } finally {
      setLoading(false);
    }
  }, [code]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleSighting(e: FormEvent) {
    e.preventDefault();
    if (!passport) return;
    setBusy(true);
    try {
      await submitLostSighting(passport.passportCode, {
        reporterName: reporterName.trim(),
        reporterPhone: reporterPhone.trim() || undefined,
        locationText: locationText.trim(),
        notes: notes.trim(),
      });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send sighting.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return <div className="container" style={{ padding: "56px 20px", textAlign: "center" }}>Verifying Health Passport…</div>;
  }

  if (!passport) {
    return (
      <div className="container" style={{ padding: "56px 20px", maxWidth: 520 }}>
        <div className="card" style={{ textAlign: "center" }}>
          <h1 style={{ marginTop: 0 }}>Passport Not Found</h1>
          <p style={{ color: "var(--ink-muted)" }}>{error || "This passport ID is invalid or set to private."}</p>
          <Link href="/" className="btn btn-primary">
            Back to PetCare Hub
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: 760, padding: "32px 20px", display: "flex", flexDirection: "column", gap: 20 }}>
      {passport.isLost && (
        <div className="card" style={{ background: "var(--danger-bg)", borderColor: "var(--danger-border)" }}>
          <div style={{ fontSize: "1.2rem", fontWeight: 800, color: "var(--danger-ink)", marginBottom: 6 }}>
            🚨 LOST PET ALERT — PLEASE HELP REUNITE {passport.name.toUpperCase()}
          </div>
          <div style={{ fontSize: "0.94rem", marginBottom: 8 }}>
            {passport.lostLastSeen ? <div><strong>Last seen:</strong> {passport.lostLastSeen}</div> : null}
            {passport.lostReward ? <div><strong>Reward:</strong> {passport.lostReward}</div> : null}
            {passport.lostNotes ? <div style={{ marginTop: 4 }}>{passport.lostNotes}</div> : null}
          </div>
          {passport.emergencyContactPhone && (
            <a href={`tel:${passport.emergencyContactPhone}`} className="btn btn-primary btn-sm">
              📞 Call Owner: {passport.emergencyContactPhone}
            </a>
          )}
        </div>
      )}

      <div className="card" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <span style={{ fontWeight: 800, fontSize: "0.84rem", textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--accent)" }}>
            Verified PetCare Hub Health Passport
          </span>
          <span className="pill pill-green">{passport.passportCode}</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <PetAvatar species={passport.species} name={passport.name} avatarUrl={passport.avatarUrl} size={72} />
          <div>
            <h1 style={{ margin: "0 0 4px", fontSize: "1.8rem", letterSpacing: "-0.02em" }}>
              {passport.name}
            </h1>
            <div style={{ color: "var(--ink-muted)" }}>
              {passport.breed}
              {passport.dob ? `, ${formatAgeFromDob(passport.dob)}` : ""} · {passport.species.toUpperCase()}
            </div>
          </div>
        </div>

        <div className="grid-4 card-subtle" style={{ fontSize: "0.88rem" }}>
          <div>
            <div style={{ color: "var(--ink-muted)", fontSize: "0.74rem" }}>Weight</div>
            <div style={{ fontWeight: 700 }}>{passport.weightKg ? `${passport.weightKg} kg` : "—"}</div>
          </div>
          <div>
            <div style={{ color: "var(--ink-muted)", fontSize: "0.74rem" }}>Microchip</div>
            <div style={{ fontWeight: 700 }}>
              {passport.microchipLast4 ? `ends ${passport.microchipLast4}` : "—"}
            </div>
          </div>
          <div>
            <div style={{ color: "var(--ink-muted)", fontSize: "0.74rem" }}>Allergies</div>
            <div style={{ fontWeight: 700, color: passport.allergies.length ? "var(--danger-ink)" : undefined }}>
              {passport.allergies.length ? passport.allergies.join(", ") : "None"}
            </div>
          </div>
          <div>
            <div style={{ color: "var(--ink-muted)", fontSize: "0.74rem" }}>Emergency Contact</div>
            <div style={{ fontWeight: 700 }}>
              {passport.emergencyContactPhone || passport.emergencyContactName || "Private"}
            </div>
          </div>
        </div>

        <div className="card-subtle" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ fontWeight: 700, fontSize: "0.82rem", textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--ink-muted)" }}>
            Vaccination Record
          </div>
          {passport.vaccinations.length === 0 ? (
            <div style={{ color: "var(--ink-muted)" }}>No vaccinations listed.</div>
          ) : (
            passport.vaccinations.map((v, i) => (
              <div
                key={v.id}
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
                  <div style={{ fontWeight: 700 }}>{v.vaccineName}</div>
                  <div style={{ fontSize: "0.82rem", color: "var(--ink-muted)" }}>
                    {v.nextDueDate ? `Next due ${formatMonthYear(v.nextDueDate)}` : `Given ${v.administeredDate}`}
                  </div>
                </div>
                <div
                  className={`vet-stamp${i % 2 === 1 ? " vet-stamp-alt" : ""}${
                    v.vetVerified ? "" : " vet-stamp-unverified"
                  }`}
                >
                  <span>{formatStampDate(v.administeredDate)}</span>
                  <span>{v.stampName ?? (v.vetName || "OWNER LOG")}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {passport.issuedTravelCertificates.length > 0 && (
          <div className="card-subtle">
            <div style={{ fontWeight: 700, marginBottom: 8 }}>✈️ Issued Fit-to-Fly Certificates</div>
            {passport.issuedTravelCertificates.map((tc) => (
              <div key={tc.certificateCode} style={{ fontSize: "0.88rem", color: "var(--stamp-ink)" }}>
                ✓ {tc.certificateCode} ({tc.destinationRegion.toUpperCase()}) · Issued by{" "}
                {tc.issuedByVetName} · Valid until {tc.expiresAt}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Sighting Report Form when Lost */}
      {passport.isLost && (
        <div className="card">
          <h2 style={{ marginTop: 0, fontSize: "1.2rem" }}>📍 Report a Sighting of {passport.name}</h2>
          {submitted ? (
            <div className="alert alert-success">
              Thank you! Your sighting report has been sent straight to {passport.name}&apos;s pet parent.
            </div>
          ) : (
            <form onSubmit={handleSighting} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div className="grid-2" style={{ gap: 10 }}>
                <div className="field">
                  <label>Your Name *</label>
                  <input className="input" required value={reporterName} onChange={(e) => setReporterName(e.target.value)} />
                </div>
                <div className="field">
                  <label>Your Phone (optional)</label>
                  <input className="input" value={reporterPhone} onChange={(e) => setReporterPhone(e.target.value)} />
                </div>
              </div>
              <div className="field">
                <label>Where did you see {passport.name}? *</label>
                <input className="input" required value={locationText} onChange={(e) => setLocationText(e.target.value)} placeholder="Street, landmark, or park" />
              </div>
              <div className="field">
                <label>Additional Notes</label>
                <textarea className="textarea" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
              <button type="submit" className="btn btn-primary" disabled={busy}>
                {busy ? "Sending…" : "Send Sighting to Owner"}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
