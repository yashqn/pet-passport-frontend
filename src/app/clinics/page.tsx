"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth-provider";
import {
  bookAppointment,
  fetchAppointments,
  fetchClinics,
  fetchMyPets,
  updateAppointmentStatus,
} from "@/lib/api";
import type { AppointmentRecord, ClinicProfile, PetSummary } from "@/lib/types";

export default function ClinicsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [clinics, setClinics] = useState<ClinicProfile[]>([]);
  const [pets, setPets] = useState<PetSummary[]>([]);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [q, setQ] = useState("");
  const [emergencyOnly, setEmergencyOnly] = useState(false);
  const [bookingClinic, setBookingClinic] = useState<ClinicProfile | null>(null);
  const [petId, setPetId] = useState("");
  const [apptType, setApptType] = useState("checkup");
  const [scheduledAt, setScheduledAt] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const list = await fetchClinics({ q, emergency: emergencyOnly });
      setClinics(list);
      if (user) {
        const [myPets, myAppts] = await Promise.all([fetchMyPets(), fetchAppointments()]);
        setPets(myPets);
        setAppointments(myAppts);
        if (myPets[0] && !petId) setPetId(myPets[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load clinics.");
    }
  }, [q, emergencyOnly, user, petId]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleBook(e: FormEvent) {
    e.preventDefault();
    if (!bookingClinic || !petId) return;
    setBusy(true);
    setError(null);
    try {
      await bookAppointment({
        petId,
        vetUserId: bookingClinic.id,
        appointmentType: apptType,
        scheduledAt: scheduledAt || new Date(Date.now() + 86_400_000).toISOString().slice(0, 16),
        reason: reason.trim(),
      });
      setBookingClinic(null);
      setReason("");
      await load();
      setNotice(
        `Appointment requested with ${bookingClinic.displayName}! Scoped patient access & contextual chat are now active.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Booking failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container" style={{ padding: "32px 20px" }}>
      <div style={{ marginBottom: 22 }}>
        <h1 style={{ margin: "0 0 6px", fontSize: "1.9rem", letterSpacing: "-0.03em" }}>
          Verified Clinics &amp; Appointments
        </h1>
        <p style={{ margin: 0, color: "var(--ink-muted)" }}>
          Book a visit to automatically share your pet&apos;s Health Passport with that vet and unlock
          real-time clinic messaging.
        </p>
      </div>

      {notice && <div className="alert alert-success" style={{ marginBottom: 16 }}>{notice}</div>}
      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

      {/* Filter Bar */}
      <div className="card-subtle" style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", marginBottom: 22 }}>
        <input
          className="input"
          style={{ flex: 1, minWidth: 220 }}
          placeholder="Search clinic, veterinarian, specialization, or city…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: "0.9rem" }}>
          <input
            type="checkbox"
            checked={emergencyOnly}
            onChange={(e) => setEmergencyOnly(e.target.checked)}
          />
          🚨 24×7 Emergency Only
        </label>
      </div>

      {/* Booking Modal Card */}
      {bookingClinic && (
        <form onSubmit={handleBook} className="card" style={{ marginBottom: 24, display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ margin: 0, fontSize: "1.2rem" }}>
              Book with {bookingClinic.displayName} · {bookingClinic.clinicName}
            </h2>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setBookingClinic(null)}>
              Close
            </button>
          </div>
          {pets.length === 0 ? (
            <div className="alert alert-warn">
              You haven&apos;t added a pet yet. <Link href="/dashboard" style={{ textDecoration: "underline" }}>Add a pet first →</Link>
            </div>
          ) : (
            <>
              <div className="grid-3">
                <div className="field">
                  <label>Select Pet *</label>
                  <select className="select" value={petId} onChange={(e) => setPetId(e.target.value)}>
                    {pets.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.breed})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Visit Type</label>
                  <select className="select" value={apptType} onChange={(e) => setApptType(e.target.value)}>
                    <option value="checkup">General Checkup</option>
                    <option value="vaccination">Vaccination &amp; Stamp</option>
                    <option value="travel_cert">Fit-to-Fly Travel Certificate</option>
                    <option value="dental">Dental Care</option>
                    <option value="emergency">Urgent / Emergency</option>
                    <option value="teleconsult">Teleconsultation</option>
                  </select>
                </div>
                <div className="field">
                  <label>Preferred Date &amp; Time *</label>
                  <input
                    type="datetime-local"
                    required
                    className="input"
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                  />
                </div>
              </div>
              <div className="field">
                <label>Reason / Symptoms</label>
                <input
                  className="input"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Annual Rabies booster + Fit-to-Fly check"
                />
              </div>
              <div>
                <button type="submit" className="btn btn-primary" disabled={busy}>
                  {busy ? "Requesting…" : "Confirm Appointment Request"}
                </button>
              </div>
            </>
          )}
        </form>
      )}

      {/* Clinics Grid */}
      <div className="grid-3" style={{ marginBottom: 34 }}>
        {clinics.map((c) => (
          <div key={c.id} className="card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 14 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {c.isVerified && <span className="pill pill-green">✓ Verified Vet</span>}
                {c.isEmergency24x7 && <span className="pill pill-danger">24×7 ER</span>}
                {c.city && <span className="pill pill-neutral">{c.city}</span>}
              </div>
              <div>
                <h2 style={{ margin: "0 0 2px", fontSize: "1.15rem" }}>{c.displayName}</h2>
                <div style={{ fontWeight: 600, color: "var(--accent)", fontSize: "0.9rem" }}>{c.clinicName}</div>
              </div>
              <div style={{ fontSize: "0.84rem", color: "var(--ink-muted)" }}>{c.specialization}</div>
              {c.bio && <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--ink-muted)", lineHeight: 1.5 }}>{c.bio}</p>}
              <div style={{ fontSize: "0.8rem", color: "var(--ink-muted)", display: "flex", flexDirection: "column", gap: 3 }}>
                {c.clinicAddress && <span>📍 {c.clinicAddress}</span>}
                {c.clinicHours && <span>🕒 {c.clinicHours}</span>}
                {c.consultationFee && <span>💳 Consult: {c.consultationFee}</span>}
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                if (!user) {
                  router.push("/login");
                  return;
                }
                setBookingClinic(c);
              }}
            >
              Book Visit &amp; Share Passport
            </button>
          </div>
        ))}
      </div>

      {/* Appointments List */}
      {user && appointments.length > 0 && (
        <div className="card">
          <h2 style={{ marginTop: 0, fontSize: "1.25rem" }}>Your Appointments</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {appointments.map((a) => (
              <div
                key={a.id}
                className="card-subtle"
                style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}
              >
                <div>
                  <div style={{ fontWeight: 700 }}>
                    {a.petName} — {a.vetName} {a.clinicName ? `(${a.clinicName})` : ""}
                  </div>
                  <div style={{ fontSize: "0.84rem", color: "var(--ink-muted)" }}>
                    {a.appointmentType.replaceAll("_", " ")} · {a.scheduledAt.replace("T", " ")}
                    {a.reason ? ` · ${a.reason}` : ""}
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span
                    className={`pill ${
                      a.status === "confirmed" || a.status === "completed"
                        ? "pill-green"
                        : a.status === "cancelled"
                          ? "pill-danger"
                          : "pill-amber"
                    }`}
                  >
                    {a.status.toUpperCase()}
                  </span>
                  {a.status !== "cancelled" && a.status !== "completed" && (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={async () => {
                        await updateAppointmentStatus(a.id, "cancelled");
                        await load();
                      }}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
