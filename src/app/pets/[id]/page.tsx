"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useAuth } from "@/components/auth-provider";
import {
  formatAgeFromDob,
  formatMonthYear,
  formatStampDate,
  PetAvatar,
} from "@/components/pet-avatar";
import { QrCodeBadge } from "@/components/qr-badge";
import {
  addMedication,
  addVaccination,
  addWeightLog,
  deleteHealthDocument,
  deleteMedication,
  deleteVaccination,
  fetchClinics,
  fetchPetDetail,
  grantVetAccess,
  logMedicationDose,
  openChatThread,
  recordVetVisitNote,
  requestTravelCertificate,
  revokeVetAccess,
  saveOfflinePassportSnapshot,
  stampVaccination,
  toggleLostPet,
  uploadHealthDocument,
  uploadPetAvatar,
} from "@/lib/api";
import type { ClinicProfile, PetDetailBundle } from "@/lib/types";

type TabId =
  | "passport"
  | "vaccines"
  | "meds"
  | "weights"
  | "vault"
  | "visits"
  | "travel"
  | "sos";

export default function PetDetailPage() {
  const params = useParams<{ id: string }>();
  const petId = params?.id ?? "";
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [bundle, setBundle] = useState<PetDetailBundle | null>(null);
  const [clinics, setClinics] = useState<ClinicProfile[]>([]);
  const [tab, setTab] = useState<TabId>("passport");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Vaccine form
  const [vName, setVName] = useState("Rabies");
  const [vCat, setVCat] = useState("rabies");
  const [vAdminDate, setVAdminDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [vNextDue, setVNextDue] = useState("");
  const [vBatch, setVBatch] = useState("");
  const [vVet, setVVet] = useState("");
  const [vClinic, setVClinic] = useState("");

  // Meds form
  const [mName, setMName] = useState("");
  const [mType, setMType] = useState("deworming");
  const [mDosage, setMDosage] = useState("");
  const [mFreq, setMFreq] = useState("Every 3 months");
  const [mStart, setMStart] = useState(() => new Date().toISOString().slice(0, 10));
  const [mNextDue, setMNextDue] = useState("");

  // Weight form
  const [wKg, setWKg] = useState("");
  const [wTemp, setWTemp] = useState("");
  const [wHr, setWHr] = useState("");
  const [wBcs, setWBcs] = useState("5");
  const [wDate, setWDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [wNotes, setWNotes] = useState("");

  // Vault upload form
  const [docTitle, setDocTitle] = useState("");
  const [docType, setDocType] = useState("lab_report");
  const [docPrivate, setDocPrivate] = useState(true);
  const [docFile, setDocFile] = useState<File | null>(null);

  // Travel cert form
  const [tRegion, setTRegion] = useState("domestic_in");
  const [tDate, setTDate] = useState("");
  const [tNotes, setTNotes] = useState("");

  // Lost Pet SOS form
  const [lostLastSeen, setLostLastSeen] = useState("");
  const [lostReward, setLostReward] = useState("");
  const [lostNotes, setLostNotes] = useState("");

  // Vet Visit Note form (for vets accessing this patient)
  const [vnComplaint, setVnComplaint] = useState("");
  const [vnDiagnosis, setVnDiagnosis] = useState("");
  const [vnPlan, setVnPlan] = useState("");
  const [vnWeight, setVnWeight] = useState("");
  const [vnTemp, setVnTemp] = useState("");
  const [vnFollowUp, setVnFollowUp] = useState("");

  // Share with vet select
  const [selectedVetId, setSelectedVetId] = useState("");

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const load = useCallback(async () => {
    if (!petId) return;
    setLoading(true);
    setError(null);
    try {
      const [detail, clinicList] = await Promise.all([fetchPetDetail(petId), fetchClinics()]);
      setBundle(detail);
      setClinics(clinicList);
      setLostLastSeen(detail.pet.lostLastSeen ?? "");
      setLostReward(detail.pet.lostReward ?? "");
      setLostNotes(detail.pet.lostNotes ?? "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load pet passport.");
    } finally {
      setLoading(false);
    }
  }, [petId]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
      return;
    }
    if (user) void load();
  }, [authLoading, user, router, load]);

  async function handleAvatarChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !bundle) return;
    setBusy(true);
    try {
      await uploadPetAvatar(bundle.pet.id, file);
      await load();
      notify("Pet photo updated!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  function handleSaveOffline() {
    if (!bundle) return;
    saveOfflinePassportSnapshot(bundle);
    notify("Health Passport saved to this device for offline access!");
  }

  async function handleAddVaccine(e: FormEvent) {
    e.preventDefault();
    if (!bundle) return;
    setBusy(true);
    setError(null);
    try {
      await addVaccination(bundle.pet.id, {
        vaccineName: vName.trim(),
        category: vCat,
        administeredDate: vAdminDate,
        nextDueDate: vNextDue || null,
        batchNumber: vBatch.trim() || null,
        vetName: vVet.trim() || null,
        clinicName: vClinic.trim() || null,
      });
      setVBatch("");
      setVNextDue("");
      await load();
      notify("Vaccination recorded on Health Passport.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add vaccination.");
    } finally {
      setBusy(false);
    }
  }

  async function handleAddMed(e: FormEvent) {
    e.preventDefault();
    if (!bundle) return;
    setBusy(true);
    try {
      await addMedication(bundle.pet.id, {
        name: mName.trim(),
        careType: mType,
        dosage: mDosage.trim(),
        frequency: mFreq.trim() || "Daily",
        startDate: mStart,
        nextDueDate: mNextDue || mStart,
      });
      setMName("");
      setMDosage("");
      await load();
      notify("Care schedule added.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add schedule.");
    } finally {
      setBusy(false);
    }
  }

  async function handleAddWeight(e: FormEvent) {
    e.preventDefault();
    if (!bundle) return;
    setBusy(true);
    try {
      await addWeightLog(bundle.pet.id, {
        weightKg: Number.parseFloat(wKg),
        temperatureC: wTemp ? Number.parseFloat(wTemp) : null,
        heartRateBpm: wHr ? Number.parseInt(wHr, 10) : null,
        bcsScore: wBcs ? Number.parseInt(wBcs, 10) : null,
        recordedDate: wDate,
        notes: wNotes.trim(),
      });
      setWKg("");
      setWNotes("");
      await load();
      notify("Weight & vitals logged.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not log weight.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDocUpload(e: FormEvent) {
    e.preventDefault();
    if (!bundle || !docFile) return;
    setBusy(true);
    try {
      await uploadHealthDocument(bundle.pet.id, {
        file: docFile,
        title: docTitle.trim() || docFile.name,
        docType,
        privateToOwner: docPrivate,
      });
      setDocTitle("");
      setDocFile(null);
      await load();
      notify("Health document saved to your private vault.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  async function handleTravelRequest(e: FormEvent) {
    e.preventDefault();
    if (!bundle) return;
    setBusy(true);
    try {
      await requestTravelCertificate(bundle.pet.id, {
        destinationRegion: tRegion,
        travelDate: tDate,
        notes: tNotes.trim(),
      });
      setTNotes("");
      await load();
      notify("Fit-to-Fly Travel Certificate requested!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not request certificate.");
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleLost(nextLost: boolean) {
    if (!bundle) return;
    setBusy(true);
    try {
      await toggleLostPet(bundle.pet.id, {
        isLost: nextLost,
        lostLastSeen: lostLastSeen.trim() || null,
        lostReward: lostReward.trim() || null,
        lostNotes: lostNotes.trim() || null,
      });
      await load();
      notify(
        nextLost
          ? "🚨 Lost Pet SOS mode ACTIVATED on QR Passport & Lost Board!"
          : "Welcome home! Lost Pet SOS mode cleared.",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update Lost status.");
    } finally {
      setBusy(false);
    }
  }

  async function handleVetVisitNote(e: FormEvent) {
    e.preventDefault();
    if (!bundle) return;
    setBusy(true);
    try {
      await recordVetVisitNote({
        petId: bundle.pet.id,
        visitDate: new Date().toISOString().slice(0, 10),
        chiefComplaint: vnComplaint.trim(),
        diagnosis: vnDiagnosis.trim(),
        treatmentPlan: vnPlan.trim(),
        weightKg: vnWeight ? Number.parseFloat(vnWeight) : null,
        temperatureC: vnTemp ? Number.parseFloat(vnTemp) : null,
        followUpDate: vnFollowUp || null,
        alsoShareInChat: true,
      });
      setVnComplaint("");
      setVnDiagnosis("");
      setVnPlan("");
      await load();
      notify("Visit note saved & shared as a card in the parent's chat!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save visit note.");
    } finally {
      setBusy(false);
    }
  }

  if (loading || !bundle) {
    return (
      <div className="container" style={{ padding: "48px 20px" }}>
        {error ? <div className="alert alert-error">{error}</div> : "Loading Health Passport…"}
      </div>
    );
  }

  const { pet, accessRole } = bundle;
  const publicOrigin = typeof window !== "undefined" ? window.location.origin : "https://pet-passport.pages.dev";
  const publicPassportUrl = `${publicOrigin}/p/${pet.passportCode}`;

  // Simple SVG Weight Chart math
  const wPoints = bundle.weightLogs;
  const minW = wPoints.length ? Math.min(...wPoints.map((p) => p.weightKg)) * 0.9 : 0;
  const maxW = wPoints.length ? Math.max(...wPoints.map((p) => p.weightKg)) * 1.1 : 10;

  return (
    <div className="container" style={{ padding: "28px 20px" }}>
      {/* Top Breadcrumb + Actions */}
      <div
        className="no-print"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 10,
          marginBottom: 18,
        }}
      >
        <Link href={accessRole === "vet" ? "/vet" : "/dashboard"} className="btn btn-outline btn-sm">
          ← {accessRole === "vet" ? "Back to Vet Patients" : "All Pets"}
        </Link>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button type="button" className="btn btn-soft btn-sm" onClick={handleSaveOffline}>
            ✈️ Save Offline Copy
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()}>
            🖨️ Print / PDF
          </button>
          <Link href={`/p/${pet.passportCode}`} className="btn btn-outline btn-sm">
            🔗 Public QR View
          </Link>
        </div>
      </div>

      {toast && (
        <div className="alert alert-success no-print" style={{ marginBottom: 16 }}>
          {toast}
        </div>
      )}
      {error && (
        <div className="alert alert-error no-print" style={{ marginBottom: 16 }}>
          {error}
        </div>
      )}

      {/* Lost SOS Banner if Active */}
      {pet.isLost && (
        <div className="alert alert-error" style={{ marginBottom: 18, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <div>
            <strong>🚨 LOST PET SOS ACTIVE</strong> — Last seen: {pet.lostLastSeen || "Not specified"}
            {pet.lostReward ? ` · Reward: ${pet.lostReward}` : ""}
          </div>
          {accessRole === "owner" && (
            <button type="button" className="btn btn-outline btn-sm" onClick={() => handleToggleLost(false)}>
              Mark Found Safe
            </button>
          )}
        </div>
      )}

      {/* Tabs */}
      <div className="tab-bar no-print">
        {(
          [
            ["passport", "🪪 Health Passport"],
            ["vaccines", `💉 Vaccinations (${bundle.vaccinations.length})`],
            ["meds", `💊 Care & Meds (${bundle.medications.length})`],
            ["weights", `📈 Weight & Vitals (${bundle.weightLogs.length})`],
            ["vault", `📁 Private Vault (${bundle.documents.length})`],
            ["visits", `🩺 Vet Notes (${bundle.visitNotes.length})`],
            ["travel", `✈️ Travel (${bundle.travelReadiness.score}%)`],
            ["sos", `🚨 SOS & Access`],
          ] as Array<[TabId, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`tab-btn${tab === id ? " active" : ""}`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: OFFICIAL HEALTH PASSPORT */}
      {tab === "passport" && (
        <div className="grid-2" style={{ alignItems: "start" }}>
          <div className="card" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontWeight: 800, letterSpacing: "0.04em", fontSize: "0.84rem", textTransform: "uppercase", color: "var(--accent)" }}>
                Official PetCare Hub Health Passport
              </span>
              <span className="pill pill-green">{pet.passportCode}</span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
              <PetAvatar species={pet.species} name={pet.name} avatarUrl={pet.avatarUrl} size={74} />
              <div style={{ flex: 1 }}>
                <h1 style={{ margin: "0 0 4px", fontSize: "1.7rem", letterSpacing: "-0.02em" }}>
                  {pet.name}
                </h1>
                <div style={{ color: "var(--ink-muted)" }}>
                  {pet.breed}
                  {pet.dob ? `, ${formatAgeFromDob(pet.dob)}` : ""} · {pet.species.toUpperCase()} ·{" "}
                  {pet.sex}
                  {pet.neutered ? " (Neutered/Spayed)" : ""}
                </div>
                {accessRole === "owner" && (
                  <label
                    className="no-print"
                    style={{
                      display: "inline-block",
                      marginTop: 8,
                      fontSize: "0.8rem",
                      color: "var(--accent)",
                      cursor: "pointer",
                      fontWeight: 600,
                    }}
                  >
                    📷 Upload / change photo
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      style={{ display: "none" }}
                      onChange={handleAvatarChange}
                    />
                  </label>
                )}
              </div>
            </div>

            <div className="grid-2 card-subtle" style={{ gap: 12, fontSize: "0.9rem" }}>
              <div>
                <div style={{ fontSize: "0.76rem", color: "var(--ink-muted)" }}>Weight</div>
                <div style={{ fontWeight: 700 }}>{pet.weightKg ? `${pet.weightKg} kg` : "Not recorded"}</div>
              </div>
              <div>
                <div style={{ fontSize: "0.76rem", color: "var(--ink-muted)" }}>Microchip</div>
                <div style={{ fontWeight: 700 }}>{pet.microchipNumber || "Not recorded"}</div>
              </div>
              <div>
                <div style={{ fontSize: "0.76rem", color: "var(--ink-muted)" }}>Allergies</div>
                <div style={{ fontWeight: 700, color: pet.allergies.length ? "var(--danger-ink)" : undefined }}>
                  {pet.allergies.length ? pet.allergies.join(", ") : "None known"}
                </div>
              </div>
              <div>
                <div style={{ fontSize: "0.76rem", color: "var(--ink-muted)" }}>Primary Vet</div>
                <div style={{ fontWeight: 700 }}>{pet.primaryVetName || "Not assigned"}</div>
              </div>
              <div>
                <div style={{ fontSize: "0.76rem", color: "var(--ink-muted)" }}>Emergency Contact</div>
                <div style={{ fontWeight: 700 }}>
                  {pet.emergencyContactName || bundle.owner?.displayName || "—"} ·{" "}
                  {pet.emergencyContactPhone || bundle.owner?.phone || "—"}
                </div>
              </div>
              <div>
                <div style={{ fontSize: "0.76rem", color: "var(--ink-muted)" }}>Blood Type / Conditions</div>
                <div style={{ fontWeight: 700 }}>
                  {pet.bloodType || "—"}
                  {pet.chronicConditions.length ? ` · ${pet.chronicConditions.join(", ")}` : ""}
                </div>
              </div>
            </div>

            {/* Vaccinations Stamp Ledger */}
            <div className="card-subtle" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ fontWeight: 700, fontSize: "0.82rem", textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--ink-muted)" }}>
                Immunization Stamps
              </div>
              {bundle.vaccinations.length === 0 ? (
                <div style={{ color: "var(--ink-muted)", fontSize: "0.9rem" }}>
                  No vaccinations recorded yet. Add one in the Vaccinations tab.
                </div>
              ) : (
                bundle.vaccinations.map((v, i) => (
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
                        {v.nextDueDate
                          ? `Next due ${formatMonthYear(v.nextDueDate)}`
                          : `Administered ${formatStampDate(v.administeredDate)}`}
                        {v.batchNumber ? ` · Lot ${v.batchNumber}` : ""}
                      </div>
                    </div>
                    <div
                      className={`vet-stamp${i % 2 === 1 ? " vet-stamp-alt" : ""}${
                        v.verifiedByVetId ? "" : " vet-stamp-unverified"
                      }`}
                    >
                      <span>{formatStampDate(v.administeredDate)}</span>
                      <span>{v.stampName ?? (v.vetName || "PARENT LOG")}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right Column: Collar QR Tag + Quick Status */}
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div className="card" style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 14 }}>
              <div style={{ fontWeight: 800, fontSize: "1.05rem" }}>
                Scannable Collar &amp; Clinic QR Passport
              </div>
              <QrCodeBadge
                value={publicPassportUrl}
                size={168}
                downloadFileName={`${pet.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-collar-qr.png`}
              />
              <div style={{ fontSize: "0.82rem", color: "var(--ink-muted)", wordBreak: "break-all" }}>
                {publicPassportUrl}
              </div>
              <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--ink-muted)", lineHeight: 1.5 }}>
                Vets, boarding kennels, airlines, or good Samaritans can scan this QR code to verify
                immunizations, allergies, and emergency phone without seeing private vault files.
              </p>
              <div className="no-print" style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
                <Link href={`/p/${pet.passportCode}`} className="btn btn-primary btn-sm">
                  Open Public Passport
                </Link>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    void navigator.clipboard?.writeText(publicPassportUrl);
                    notify("Public Passport link copied!");
                  }}
                >
                  📋 Copy Link
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={handleSaveOffline}>
                  Save Offline Copy
                </button>
              </div>
            </div>

            <div className="card-subtle">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <strong>✈️ Travel Readiness Score</strong>
                <span className={`pill ${bundle.travelReadiness.score === 100 ? "pill-green" : "pill-amber"}`}>
                  {bundle.travelReadiness.score}%
                </span>
              </div>
              <div className="progress-track" style={{ marginBottom: 12 }}>
                <div className="progress-fill" style={{ width: `${bundle.travelReadiness.score}%` }} />
              </div>
              {bundle.travelReadiness.checks.map((chk) => (
                <div key={chk.key} style={{ fontSize: "0.86rem", marginBottom: 8 }}>
                  <strong>{chk.status === "pass" ? "✅" : chk.status === "warn" ? "⚠️" : "❌"} {chk.label}</strong>
                  <div style={{ color: "var(--ink-muted)", fontSize: "0.8rem" }}>{chk.detail}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: VACCINATIONS */}
      {tab === "vaccines" && (
        <div className="grid-2" style={{ alignItems: "start" }}>
          <form onSubmit={handleAddVaccine} className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: "1.18rem" }}>Record a vaccination or preventive dose</h2>
            <div className="grid-2" style={{ gap: 10 }}>
              <div className="field">
                <label>Vaccine / Dose Name *</label>
                <input
                  className="input"
                  required
                  value={vName}
                  onChange={(e) => setVName(e.target.value)}
                  placeholder="Rabies, DHPPi, Leptospirosis, FVRCP…"
                />
              </div>
              <div className="field">
                <label>Category</label>
                <select className="select" value={vCat} onChange={(e) => setVCat(e.target.value)}>
                  <option value="rabies">Rabies</option>
                  <option value="core">Core Vaccine (DHPPi / FVRCP)</option>
                  <option value="non_core">Non-Core (Lepto / Bordetella)</option>
                  <option value="deworming">Deworming</option>
                  <option value="tick_flea">Tick &amp; Flea</option>
                </select>
              </div>
            </div>
            <div className="grid-2" style={{ gap: 10 }}>
              <div className="field">
                <label>Administered Date *</label>
                <input type="date" className="input" required value={vAdminDate} onChange={(e) => setVAdminDate(e.target.value)} />
              </div>
              <div className="field">
                <label>Next Due Date</label>
                <input type="date" className="input" value={vNextDue} onChange={(e) => setVNextDue(e.target.value)} />
              </div>
            </div>
            <div className="grid-3" style={{ gap: 10 }}>
              <div className="field">
                <label>Batch / Lot #</label>
                <input className="input" value={vBatch} onChange={(e) => setVBatch(e.target.value)} placeholder="NB-4821" />
              </div>
              <div className="field">
                <label>Vet Name</label>
                <input className="input" value={vVet} onChange={(e) => setVVet(e.target.value)} placeholder="Dr. Anita Rao" />
              </div>
              <div className="field">
                <label>Clinic Name</label>
                <input className="input" value={vClinic} onChange={(e) => setVClinic(e.target.value)} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={busy}>
              {busy ? "Saving…" : accessRole === "vet" ? "Record & Apply Official Vet Stamp" : "Record Vaccination"}
            </button>
          </form>

          <div className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: "1.18rem" }}>Vaccination History</h2>
            {bundle.vaccinations.length === 0 ? (
              <p style={{ color: "var(--ink-muted)" }}>No doses recorded yet.</p>
            ) : (
              bundle.vaccinations.map((v, idx) => (
                <div key={v.id} className="card-subtle" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{v.vaccineName}</div>
                    <div style={{ fontSize: "0.82rem", color: "var(--ink-muted)" }}>
                      Given {v.administeredDate}
                      {v.nextDueDate ? ` · Next due ${v.nextDueDate}` : ""}
                    </div>
                    {v.batchNumber && (
                      <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>
                        Lot: {v.batchNumber} {v.clinicName ? `· ${v.clinicName}` : ""}
                      </div>
                    )}
                    <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                      {accessRole === "vet" && !v.verifiedByVetId && (
                        <button
                          type="button"
                          className="btn btn-soft btn-sm"
                          onClick={async () => {
                            await stampVaccination(pet.id, v.id);
                            await load();
                            notify("Official vet stamp applied!");
                          }}
                        >
                          ✓ Apply Vet Stamp
                        </button>
                      )}
                      {accessRole === "owner" && (
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={async () => {
                            await deleteVaccination(pet.id, v.id);
                            await load();
                          }}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                  <div
                    className={`vet-stamp${idx % 2 === 1 ? " vet-stamp-alt" : ""}${
                      v.verifiedByVetId ? "" : " vet-stamp-unverified"
                    }`}
                  >
                    <span>{formatStampDate(v.administeredDate)}</span>
                    <span>{v.stampName ?? (v.vetName || "PARENT LOG")}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: MEDICATIONS & RECURRING CARE */}
      {tab === "meds" && (
        <div className="grid-2" style={{ alignItems: "start" }}>
          <form onSubmit={handleAddMed} className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: "1.18rem" }}>Add Medication or Care Routine</h2>
            <div className="grid-2" style={{ gap: 10 }}>
              <div className="field">
                <label>Name *</label>
                <input
                  className="input"
                  required
                  placeholder="Drontal Plus / Bravecto / Ear Drops"
                  value={mName}
                  onChange={(e) => setMName(e.target.value)}
                />
              </div>
              <div className="field">
                <label>Type</label>
                <select className="select" value={mType} onChange={(e) => setMType(e.target.value)}>
                  <option value="medication">Medication</option>
                  <option value="deworming">Deworming</option>
                  <option value="flea_tick">Flea &amp; Tick</option>
                  <option value="supplement">Supplement</option>
                  <option value="grooming">Grooming</option>
                  <option value="custom">Custom Care</option>
                </select>
              </div>
            </div>
            <div className="grid-2" style={{ gap: 10 }}>
              <div className="field">
                <label>Dosage</label>
                <input className="input" placeholder="1 chewable tablet" value={mDosage} onChange={(e) => setMDosage(e.target.value)} />
              </div>
              <div className="field">
                <label>Frequency</label>
                <input className="input" placeholder="Daily / Monthly / Every 3 months" value={mFreq} onChange={(e) => setMFreq(e.target.value)} />
              </div>
            </div>
            <div className="grid-2" style={{ gap: 10 }}>
              <div className="field">
                <label>Start Date *</label>
                <input type="date" className="input" required value={mStart} onChange={(e) => setMStart(e.target.value)} />
              </div>
              <div className="field">
                <label>Next Due Date</label>
                <input type="date" className="input" value={mNextDue} onChange={(e) => setMNextDue(e.target.value)} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={busy}>
              Add to Care Schedule
            </button>
          </form>

          <div className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: "1.18rem" }}>Active Care &amp; Medication Tracker</h2>
            {bundle.medications.length === 0 ? (
              <p style={{ color: "var(--ink-muted)" }}>No recurring care schedules yet.</p>
            ) : (
              bundle.medications.map((m) => (
                <div key={m.id} className="card-subtle" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{m.name}</div>
                    <div style={{ fontSize: "0.84rem", color: "var(--ink-muted)" }}>
                      {m.dosage ? `${m.dosage} · ` : ""}{m.frequency}
                      {m.nextDueDate ? ` · Next due ${m.nextDueDate}` : ""}
                    </div>
                    {m.lastGivenAt && (
                      <div style={{ fontSize: "0.78rem", color: "var(--stamp-ink)", marginTop: 4 }}>
                        ✓ Last given: {new Date(m.lastGivenAt).toLocaleString()}
                      </div>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-soft btn-sm"
                      onClick={async () => {
                        await logMedicationDose(pet.id, m.id);
                        await load();
                        notify(`Logged dose for ${m.name}!`);
                      }}
                    >
                      ✓ Mark Dose Given
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={async () => {
                        await deleteMedication(pet.id, m.id);
                        await load();
                      }}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 4: WEIGHT & VITALS */}
      {tab === "weights" && (
        <div className="grid-2" style={{ alignItems: "start" }}>
          <form onSubmit={handleAddWeight} className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: "1.18rem" }}>Log Weight &amp; Vitals</h2>
            <div className="grid-2" style={{ gap: 10 }}>
              <div className="field">
                <label>Weight (kg) *</label>
                <input type="number" step="0.1" min="0.1" required className="input" value={wKg} onChange={(e) => setWKg(e.target.value)} placeholder="12.4" />
              </div>
              <div className="field">
                <label>Date *</label>
                <input type="date" required className="input" value={wDate} onChange={(e) => setWDate(e.target.value)} />
              </div>
            </div>
            <div className="grid-3" style={{ gap: 10 }}>
              <div className="field">
                <label>Temp (°C)</label>
                <input type="number" step="0.1" className="input" value={wTemp} onChange={(e) => setWTemp(e.target.value)} placeholder="38.5" />
              </div>
              <div className="field">
                <label>Heart Rate (bpm)</label>
                <input type="number" className="input" value={wHr} onChange={(e) => setWHr(e.target.value)} placeholder="90" />
              </div>
              <div className="field">
                <label>BCS (1–9)</label>
                <input type="number" min="1" max="9" className="input" value={wBcs} onChange={(e) => setWBcs(e.target.value)} />
              </div>
            </div>
            <div className="field">
              <label>Notes</label>
              <input className="input" value={wNotes} onChange={(e) => setWNotes(e.target.value)} placeholder="Healthy appetite after switching kibble" />
            </div>
            <button type="submit" className="btn btn-primary" disabled={busy}>
              Save Vitals Entry
            </button>
          </form>

          <div className="card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <h2 style={{ margin: 0, fontSize: "1.18rem" }}>Weight Trend</h2>
            {wPoints.length >= 2 ? (
              <svg viewBox="0 0 420 150" style={{ width: "100%", height: 150, background: "var(--surface-2)", borderRadius: 12 }}>
                <polyline
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="3"
                  points={wPoints
                    .map((p, i) => {
                      const x = 24 + (i / (wPoints.length - 1)) * 372;
                      const y = 128 - ((p.weightKg - minW) / Math.max(0.1, maxW - minW)) * 104;
                      return `${x.toFixed(1)},${y.toFixed(1)}`;
                    })
                    .join(" ")}
                />
                {wPoints.map((p, i) => {
                  const x = 24 + (i / (wPoints.length - 1)) * 372;
                  const y = 128 - ((p.weightKg - minW) / Math.max(0.1, maxW - minW)) * 104;
                  return (
                    <g key={p.id}>
                      <circle cx={x} cy={y} r="4.5" fill="var(--stamp-ink)" />
                      <text x={x} y={y - 10} textAnchor="middle" fill="var(--ink)" fontSize="10" fontWeight="700">
                        {p.weightKg}kg
                      </text>
                    </g>
                  );
                })}
              </svg>
            ) : (
              <p style={{ color: "var(--ink-muted)", fontSize: "0.9rem" }}>
                Log at least 2 weight readings to render the trend chart.
              </p>
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[...wPoints].reverse().map((w) => (
                <div key={w.id} className="card-subtle" style={{ display: "flex", justifyContent: "space-between", fontSize: "0.88rem" }}>
                  <div>
                    <strong>{w.weightKg} kg</strong>
                    {w.temperatureC ? ` · ${w.temperatureC}°C` : ""}
                    {w.heartRateBpm ? ` · ${w.heartRateBpm} bpm` : ""}
                    {w.bcsScore ? ` · BCS ${w.bcsScore}/9` : ""}
                    {w.notes ? <div style={{ color: "var(--ink-muted)", fontSize: "0.8rem" }}>{w.notes}</div> : null}
                  </div>
                  <span style={{ color: "var(--ink-muted)", fontSize: "0.8rem" }}>
                    {w.recordedDate} ({w.recordedByRole})
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: PRIVATE R2 HEALTH DOCUMENT VAULT */}
      {tab === "vault" && (
        <div className="grid-2" style={{ alignItems: "start" }}>
          <form onSubmit={handleDocUpload} className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: "1.18rem" }}>Upload to Private Health Vault</h2>
            <div className="field">
              <label>Document Title *</label>
              <input className="input" required value={docTitle} onChange={(e) => setDocTitle(e.target.value)} placeholder="CBC Blood Panel — Dec 2026" />
            </div>
            <div className="field">
              <label>Document Type</label>
              <select className="select" value={docType} onChange={(e) => setDocType(e.target.value)}>
                <option value="lab_report">Lab / Blood Report</option>
                <option value="prescription">Prescription</option>
                <option value="xray">X-Ray / Ultrasound</option>
                <option value="vaccine_card">Paper Vaccine Card Scan</option>
                <option value="microchip_cert">Microchip Certificate</option>
                <option value="travel_cert">Travel / Export Paper</option>
                <option value="insurance">Pet Insurance Policy</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="field">
              <label>File (PDF, PNG, JPEG, WebP · max 6 MiB) *</label>
              <input
                type="file"
                className="input"
                required
                accept="application/pdf,image/png,image/jpeg,image/webp"
                onChange={(e) => setDocFile(e.target.files?.[0] ?? null)}
              />
            </div>
            {accessRole === "owner" && (
              <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: "0.88rem" }}>
                <input type="checkbox" checked={docPrivate} onChange={(e) => setDocPrivate(e.target.checked)} />
                Keep strictly private to me (hidden even from booked vets)
              </label>
            )}
            <button type="submit" className="btn btn-primary" disabled={busy || !docFile}>
              {busy ? "Uploading document…" : "Upload Document"}
            </button>
          </form>

          <div className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: "1.18rem" }}>Vaulted Health Documents</h2>
            {bundle.documents.length === 0 ? (
              <p style={{ color: "var(--ink-muted)" }}>No health documents uploaded yet.</p>
            ) : (
              bundle.documents.map((doc) => (
                <div key={doc.id} className="card-subtle" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{doc.title}</div>
                    <div style={{ fontSize: "0.8rem", color: "var(--ink-muted)" }}>
                      {doc.docType.replaceAll("_", " ")} · {(doc.fileSize / 1024).toFixed(0)} KB ·{" "}
                      {doc.privateToOwner ? "🔒 Owner Only" : "🩺 Shared with Assigned Vets"}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <a href={doc.downloadUrl} target="_blank" rel="noreferrer" className="btn btn-soft btn-sm">
                      Open
                    </a>
                    {accessRole === "owner" && (
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={async () => {
                          await deleteHealthDocument(pet.id, doc.id);
                          await load();
                        }}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 6: VET VISIT NOTES */}
      {tab === "visits" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {accessRole === "vet" && (
            <form onSubmit={handleVetVisitNote} className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <h2 style={{ margin: 0, fontSize: "1.18rem" }}>🩺 Log Clinical Visit Note (Instant Parent Visibility + Chat Card)</h2>
              <div className="grid-2" style={{ gap: 10 }}>
                <div className="field">
                  <label>Chief Complaint</label>
                  <input className="input" value={vnComplaint} onChange={(e) => setVnComplaint(e.target.value)} placeholder="Annual wellness check / mild itchiness" />
                </div>
                <div className="field">
                  <label>Diagnosis *</label>
                  <input className="input" required value={vnDiagnosis} onChange={(e) => setVnDiagnosis(e.target.value)} placeholder="Healthy / Seasonal allergic dermatitis" />
                </div>
              </div>
              <div className="field">
                <label>Treatment Plan &amp; Instructions</label>
                <textarea className="textarea" rows={3} value={vnPlan} onChange={(e) => setVnPlan(e.target.value)} />
              </div>
              <div className="grid-3" style={{ gap: 10 }}>
                <div className="field">
                  <label>Weight (kg)</label>
                  <input type="number" step="0.1" className="input" value={vnWeight} onChange={(e) => setVnWeight(e.target.value)} />
                </div>
                <div className="field">
                  <label>Temp (°C)</label>
                  <input type="number" step="0.1" className="input" value={vnTemp} onChange={(e) => setVnTemp(e.target.value)} />
                </div>
                <div className="field">
                  <label>Follow-up Date</label>
                  <input type="date" className="input" value={vnFollowUp} onChange={(e) => setVnFollowUp(e.target.value)} />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" disabled={busy}>
                Save Visit Note &amp; Send Card to Parent
              </button>
            </form>
          )}

          <div className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: "1.18rem" }}>Clinical Visit History</h2>
            {bundle.visitNotes.length === 0 ? (
              <p style={{ color: "var(--ink-muted)" }}>
                No clinic visit notes recorded yet. When your vet logs notes during a visit, they appear here immediately.
              </p>
            ) : (
              bundle.visitNotes.map((vn) => (
                <div key={vn.id} className="card-subtle" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                    <strong>
                      {vn.vetName} {vn.vetVerified ? "✓" : ""} {vn.clinicName ? `· ${vn.clinicName}` : ""}
                    </strong>
                    <span className="pill pill-neutral">{vn.visitDate}</span>
                  </div>
                  {vn.chiefComplaint && <div style={{ fontSize: "0.86rem", color: "var(--ink-muted)" }}>Reason: {vn.chiefComplaint}</div>}
                  <div style={{ fontWeight: 700 }}>Diagnosis: {vn.diagnosis}</div>
                  {vn.treatmentPlan && <div style={{ fontSize: "0.9rem", lineHeight: 1.5 }}>{vn.treatmentPlan}</div>}
                  <div style={{ display: "flex", gap: 12, fontSize: "0.82rem", color: "var(--ink-muted)", flexWrap: "wrap" }}>
                    {vn.weightKg && <span>Weight: {vn.weightKg} kg</span>}
                    {vn.temperatureC && <span>Temp: {vn.temperatureC}°C</span>}
                    {vn.followUpDate && <span>Follow-up: {vn.followUpDate}</span>}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 7: TRAVEL READINESS & FIT-TO-FLY CERTIFICATES */}
      {tab === "travel" && (
        <div className="grid-2" style={{ alignItems: "start" }}>
          <div className="card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2 style={{ margin: 0, fontSize: "1.18rem" }}>✈️ Airline &amp; Border Readiness</h2>
              <span className={`pill ${bundle.travelReadiness.score === 100 ? "pill-green" : "pill-amber"}`}>
                {bundle.travelReadiness.score}% Ready
              </span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${bundle.travelReadiness.score}%` }} />
            </div>

            {bundle.travelReadiness.checks.map((chk) => (
              <div key={chk.key} className="card-subtle">
                <div style={{ fontWeight: 700 }}>
                  {chk.status === "pass" ? "✅" : chk.status === "warn" ? "⚠️" : "❌"} {chk.label}
                </div>
                <div style={{ fontSize: "0.84rem", color: "var(--ink-muted)", marginTop: 4 }}>{chk.detail}</div>
              </div>
            ))}

            {accessRole === "owner" && (
              <form onSubmit={handleTravelRequest} style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 8 }}>
                <strong>Request Official Fit-to-Fly Certificate from Your Vet</strong>
                <div className="grid-2" style={{ gap: 10 }}>
                  <div className="field">
                    <label>Destination</label>
                    <select className="select" value={tRegion} onChange={(e) => setTRegion(e.target.value)}>
                      <option value="domestic_in">Domestic India Flight</option>
                      <option value="eu_uk">European Union / UK</option>
                      <option value="usa">United States (CDC)</option>
                      <option value="uae">UAE / Dubai</option>
                      <option value="singapore">Singapore (AVS)</option>
                      <option value="international">Other International</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Travel Date *</label>
                    <input type="date" required className="input" value={tDate} onChange={(e) => setTDate(e.target.value)} />
                  </div>
                </div>
                <div className="field">
                  <label>Airline / Notes</label>
                  <input className="input" value={tNotes} onChange={(e) => setTNotes(e.target.value)} placeholder="Air India cabin travel / kennel check" />
                </div>
                <button type="submit" className="btn btn-primary" disabled={busy}>
                  Request Fit-to-Fly Certificate
                </button>
              </form>
            )}
          </div>

          <div className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: "1.18rem" }}>Travel Certificates</h2>
            {bundle.travelCertificates.length === 0 ? (
              <p style={{ color: "var(--ink-muted)" }}>No travel certificates requested yet.</p>
            ) : (
              bundle.travelCertificates.map((tc) => (
                <div key={tc.id} className="card-subtle" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <strong>{tc.certificateCode}</strong>
                    <span className={`pill ${tc.status === "issued" ? "pill-green" : "pill-amber"}`}>
                      {tc.status.toUpperCase()}
                    </span>
                  </div>
                  <div style={{ fontSize: "0.86rem", color: "var(--ink-muted)" }}>
                    Region: {tc.destinationRegion.toUpperCase()} · Travel Date: {tc.travelDate}
                  </div>
                  {tc.issuedByVetName && (
                    <div style={{ fontSize: "0.84rem", color: "var(--stamp-ink)" }}>
                      ✓ Issued by {tc.issuedByVetName} ({tc.clinicName}) · Valid until {tc.expiresAt}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 8: LOST PET SOS & SCOPED VET ACCESS */}
      {tab === "sos" && (
        <div className="grid-2" style={{ alignItems: "start" }}>
          <div className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: "1.18rem" }}>🚨 Lost Pet SOS Collar Mode</h2>
            <p style={{ margin: 0, color: "var(--ink-muted)", fontSize: "0.88rem" }}>
              Activating Lost SOS immediately puts a high-visibility emergency banner on{" "}
              <code>/p/{pet.passportCode}</code> and publishes {pet.name} on the public Lost Pets SOS
              Board so finders can report sightings.
            </p>
            <div className="field">
              <label>Last Seen Location</label>
              <input className="input" value={lostLastSeen} onChange={(e) => setLostLastSeen(e.target.value)} placeholder="Indiranagar 12th Main Park" />
            </div>
            <div className="field">
              <label>Reward (optional)</label>
              <input className="input" value={lostReward} onChange={(e) => setLostReward(e.target.value)} placeholder="₹5,000 reward" />
            </div>
            <div className="field">
              <label>Helpful Notes for Finders</label>
              <textarea className="textarea" rows={2} value={lostNotes} onChange={(e) => setLostNotes(e.target.value)} placeholder="Friendly, responds to Biscuit, wearing blue collar" />
            </div>
            {accessRole === "owner" && (
              <div style={{ display: "flex", gap: 10 }}>
                {!pet.isLost ? (
                  <button type="button" className="btn btn-danger" disabled={busy} onClick={() => handleToggleLost(true)}>
                    🚨 Activate Lost Pet SOS
                  </button>
                ) : (
                  <button type="button" className="btn btn-primary" disabled={busy} onClick={() => handleToggleLost(false)}>
                    ✓ Mark Pet Found Safe
                  </button>
                )}
              </div>
            )}

            {bundle.sightings.length > 0 && (
              <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 8 }}>
                <strong>Reported Sightings ({bundle.sightings.length})</strong>
                {bundle.sightings.map((s) => (
                  <div key={s.id} className="card-subtle" style={{ fontSize: "0.86rem" }}>
                    <strong>{s.locationText}</strong> — by {s.reporterName}
                    {s.reporterPhone ? ` (${s.reporterPhone})` : ""}
                    {s.notes && <div style={{ color: "var(--ink-muted)" }}>{s.notes}</div>}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <h2 style={{ margin: 0, fontSize: "1.18rem" }}>🔒 Authorized Vets (&ldquo;Your patients only&rdquo;)</h2>
            <p style={{ margin: 0, color: "var(--ink-muted)", fontSize: "0.88rem" }}>
              Only the clinics listed below can view {pet.name}&apos;s record, apply green vaccine
              stamps, or write visit notes.
            </p>

            {accessRole === "owner" && clinics.length > 0 && (
              <div style={{ display: "flex", gap: 8 }}>
                <select className="select" value={selectedVetId} onChange={(e) => setSelectedVetId(e.target.value)}>
                  <option value="">Select a clinic / vet to grant access…</option>
                  {clinics.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.displayName} — {c.clinicName} ({c.city || "India"})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={!selectedVetId || busy}
                  onClick={async () => {
                    await grantVetAccess(pet.id, selectedVetId);
                    await load();
                    notify("Vet access granted!");
                  }}
                >
                  Grant
                </button>
              </div>
            )}

            {bundle.authorizedVets.length === 0 ? (
              <p style={{ color: "var(--ink-muted)", fontSize: "0.9rem" }}>
                No clinics currently have access. Book an appointment or grant access above.
              </p>
            ) : (
              bundle.authorizedVets.map((va) => (
                <div key={va.vetUserId} className="card-subtle" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>
                      {va.displayName} {va.isVerified ? "✓" : ""}
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "var(--ink-muted)" }}>
                      {va.clinicName || "Clinic"} {va.city ? `· ${va.city}` : ""}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-soft btn-sm"
                      onClick={async () => {
                        const tid = await openChatThread(pet.id, va.vetUserId);
                        router.push(`/messages?thread=${tid}`);
                      }}
                    >
                      💬 Chat
                    </button>
                    {accessRole === "owner" && (
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={async () => {
                          await revokeVetAccess(pet.id, va.vetUserId);
                          await load();
                          notify("Vet access revoked.");
                        }}
                      >
                        Revoke
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
