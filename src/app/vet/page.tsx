"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth-provider";
import { PetAvatar } from "@/components/pet-avatar";
import {
  fetchAppointments,
  fetchVetPatients,
  issueTravelCertificate,
  openChatThread,
  updateAppointmentStatus,
  updateMyProfile,
} from "@/lib/api";
import type { AppointmentRecord } from "@/lib/types";

type VetPatientData = Awaited<ReturnType<typeof fetchVetPatients>>;

export default function VetPortalPage() {
  const { user, loading: authLoading, refreshUser } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<VetPatientData>({ patients: [], pendingTravelCerts: [] });
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Vet profile fields
  const [clinicName, setClinicName] = useState("");
  const [license, setLicense] = useState("");
  const [spec, setSpec] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [hours, setHours] = useState("");
  const [er24, setEr24] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [pat, appts] = await Promise.all([fetchVetPatients(), fetchAppointments()]);
      setData(pat);
      setAppointments(appts);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load vet workspace.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
      return;
    }
    if (user) {
      setClinicName(user.clinicName ?? "");
      setLicense(user.vetLicenseNumber ?? "");
      setSpec(user.vetSpecialization ?? "");
      setCity(user.city ?? "");
      setAddress(user.clinicAddress ?? "");
      setHours(user.clinicHours ?? "");
      setEr24(user.isEmergency24x7);
      void load();
    }
  }, [authLoading, user, router, load]);

  async function saveClinicProfile(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await updateMyProfile({
        accountType: "vet",
        clinicName: clinicName.trim() || null,
        vetLicenseNumber: license.trim() || null,
        vetSpecialization: spec.trim() || null,
        city: city.trim() || null,
        clinicAddress: address.trim() || null,
        clinicHours: hours.trim() || null,
        isEmergency24x7: er24,
      });
      await refreshUser();
      setNotice("Clinic profile saved! Admins can now review and grant your Verified Vet stamp badge.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update clinic profile.");
    }
  }

  if (authLoading || loading) {
    return <div className="container" style={{ padding: "52px 20px" }}>Loading Vet Workspace…</div>;
  }

  const vetAppointments = appointments.filter((a) => a.vetUserId === user?.id);

  return (
    <div className="container" style={{ padding: "32px 20px", display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
            <span className={`pill ${user?.isVerified ? "pill-green" : "pill-amber"}`}>
              {user?.isVerified ? "✓ Verified Veterinarian (Stamping Enabled)" : "⏳ Pending Admin Verification"}
            </span>
          </div>
          <h1 style={{ margin: 0, fontSize: "1.9rem", letterSpacing: "-0.03em" }}>
            Vets &amp; Clinics Workspace
          </h1>
          <p style={{ margin: "4px 0 0", color: "var(--ink-muted)" }}>
            Your patients only — open any patient to log visit notes, stamp vaccines, or issue Fit-to-Fly certificates.
          </p>
        </div>
        <Link href="/messages" className="btn btn-primary btn-sm">
          💬 Open Clinic Messages
        </Link>
      </div>

      {notice && <div className="alert alert-success">{notice}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {/* Patients Roster */}
      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: "1.25rem" }}>
          🐾 My Patients ({data.patients.length})
        </h2>
        {data.patients.length === 0 ? (
          <p style={{ color: "var(--ink-muted)", marginBottom: 0 }}>
            No patients have shared access with you yet. When a pet parent books an appointment or
            shares their pet&apos;s passport with your clinic, they appear here automatically.
          </p>
        ) : (
          <div className="grid-2">
            {data.patients.map((p) => (
              <div key={p.id} className="card-subtle" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <PetAvatar species={p.species} name={p.name} avatarUrl={p.avatarUrl} size={52} />
                  <div>
                    <div style={{ fontWeight: 800 }}>{p.name}</div>
                    <div style={{ fontSize: "0.84rem", color: "var(--ink-muted)" }}>
                      {p.breed} · Parent: {p.ownerName}
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>
                      {p.passportCode} {p.allergies.length ? `· Allergies: ${p.allergies.join(", ")}` : ""}
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <Link href={`/pets/${p.id}`} className="btn btn-primary btn-sm">
                    Open Record
                  </Link>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={async () => {
                      if (!user) return;
                      const tid = await openChatThread(p.id, user.id);
                      router.push(`/messages?thread=${tid}`);
                    }}
                  >
                    💬 Chat
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pending Travel Certs */}
      {data.pendingTravelCerts.length > 0 && (
        <div className="card">
          <h2 style={{ marginTop: 0, fontSize: "1.2rem" }}>✈️ Pending Fit-to-Fly Certificate Requests</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {data.pendingTravelCerts.map((tc) => (
              <div key={tc.id} className="card-subtle" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <div>
                  <strong>{tc.petName}</strong> ({tc.passportCode}) · {tc.destinationRegion.toUpperCase()} · Travel: {tc.travelDate}
                  <div style={{ fontSize: "0.82rem", color: "var(--ink-muted)" }}>
                    Code: {tc.certificateCode} · Chip: {tc.microchipNumber || "Missing"}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={!user?.isVerified}
                  onClick={async () => {
                    await issueTravelCertificate(tc.id);
                    await load();
                    setNotice(`Issued Fit-to-Fly certificate ${tc.certificateCode}!`);
                  }}
                >
                  ✓ Verify &amp; Issue Certificate
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Clinic Appointments Queue */}
      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: "1.2rem" }}>📅 Clinic Appointments ({vetAppointments.length})</h2>
        {vetAppointments.length === 0 ? (
          <p style={{ color: "var(--ink-muted)", marginBottom: 0 }}>No appointments booked yet.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {vetAppointments.map((a) => (
              <div key={a.id} className="card-subtle" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <div>
                  <div style={{ fontWeight: 700 }}>
                    {a.petName} ({a.petBreed}) — Parent: {a.parentName}
                  </div>
                  <div style={{ fontSize: "0.84rem", color: "var(--ink-muted)" }}>
                    {a.appointmentType} · {a.scheduledAt.replace("T", " ")} {a.reason ? `· ${a.reason}` : ""}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span className="pill pill-neutral">{a.status.toUpperCase()}</span>
                  {a.status === "requested" && (
                    <button
                      type="button"
                      className="btn btn-soft btn-sm"
                      onClick={async () => {
                        await updateAppointmentStatus(a.id, "confirmed");
                        await load();
                      }}
                    >
                      Confirm
                    </button>
                  )}
                  {a.status === "confirmed" && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={async () => {
                        await updateAppointmentStatus(a.id, "completed");
                        await load();
                      }}
                    >
                      Complete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Clinic Directory Profile Settings */}
      <form onSubmit={saveClinicProfile} className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <h2 style={{ margin: 0, fontSize: "1.2rem" }}>Clinic Profile &amp; License Details</h2>
        <div className="grid-3">
          <div className="field">
            <label>Clinic Name</label>
            <input className="input" value={clinicName} onChange={(e) => setClinicName(e.target.value)} />
          </div>
          <div className="field">
            <label>Vet License / VCI #</label>
            <input className="input" value={license} onChange={(e) => setLicense(e.target.value)} />
          </div>
          <div className="field">
            <label>City</label>
            <input className="input" value={city} onChange={(e) => setCity(e.target.value)} />
          </div>
        </div>
        <div className="grid-2">
          <div className="field">
            <label>Specialization</label>
            <input className="input" value={spec} onChange={(e) => setSpec(e.target.value)} />
          </div>
          <div className="field">
            <label>Clinic Hours</label>
            <input className="input" value={hours} onChange={(e) => setHours(e.target.value)} />
          </div>
        </div>
        <div className="field">
          <label>Clinic Address</label>
          <input className="input" value={address} onChange={(e) => setAddress(e.target.value)} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
            <input type="checkbox" checked={er24} onChange={(e) => setEr24(e.target.checked)} />
            24×7 Emergency Clinic
          </label>
          <button type="submit" className="btn btn-primary btn-sm">
            Save Clinic Profile
          </button>
        </div>
      </form>
    </div>
  );
}
