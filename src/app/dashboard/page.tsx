"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth-provider";
import { formatAgeFromDob, formatMonthYear, formatStampDate, PetAvatar } from "@/components/pet-avatar";
import {
  addMedication,
  addVaccination,
  addWeightLog,
  createPet,
  fetchMyPets,
  readOfflinePassports,
} from "@/lib/api";
import type { PetSummary } from "@/lib/types";

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [pets, setPets] = useState<PetSummary[]>([]);
  const [offlineCount, setOfflineCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Add pet form
  const [name, setName] = useState("");
  const [species, setSpecies] = useState("dog");
  const [breed, setBreed] = useState("");
  const [sex, setSex] = useState("unknown");
  const [neutered, setNeutered] = useState(false);
  const [dob, setDob] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [microchipNumber, setMicrochipNumber] = useState("");
  const [allergiesText, setAllergiesText] = useState("");
  const [primaryVetName, setPrimaryVetName] = useState("");
  const [emergencyContactPhone, setEmergencyContactPhone] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchMyPets();
      setPets(list);
      setOfflineCount(readOfflinePassports().length);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load your pets.");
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
      void load();
      if (user.phone && !emergencyContactPhone) {
        setEmergencyContactPhone(user.phone);
      }
    }
  }, [authLoading, user, router, load, emergencyContactPhone]);

  async function handleAddPet(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const created = await createPet({
        name: name.trim(),
        species,
        breed: breed.trim() || "Mixed Breed",
        sex,
        neutered,
        dob: dob || null,
        weightKg: weightKg ? Number.parseFloat(weightKg) : null,
        microchipNumber: microchipNumber.trim() || null,
        allergies: allergiesText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        primaryVetName: primaryVetName.trim() || null,
        emergencyContactPhone: emergencyContactPhone.trim() || null,
      });
      setShowAdd(false);
      router.push(`/pets/${created.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create pet profile.");
    } finally {
      setBusy(false);
    }
  }

  async function handleLoadSamplePet() {
    setError(null);
    setBusy(true);
    try {
      const sample = await createPet({
        name: "Biscuit",
        species: "dog",
        breed: "Beagle",
        sex: "male",
        neutered: true,
        dob: "2023-06-14",
        weightKg: 12.4,
        microchipNumber: "900118001234417",
        microchipRegistry: "PetLink ISO Registry",
        allergies: ["Chicken"],
        primaryVetName: "Dr. Anita Rao",
        primaryClinicName: "Indiranagar Paws & Whiskers Clinic",
        emergencyContactName: user?.displayName || "Pet Parent",
        emergencyContactPhone: user?.phone || "+91 98765 43210",
      });
      await Promise.all([
        addVaccination(sample.id, {
          vaccineName: "Rabies",
          category: "rabies",
          administeredDate: "2026-01-14",
          nextDueDate: "2027-01-14",
          batchNumber: "RB-2601",
          vetName: "Dr. Anita Rao",
          clinicName: "Indiranagar Paws & Whiskers Clinic",
        }),
        addVaccination(sample.id, {
          vaccineName: "DHPPi",
          category: "core",
          administeredDate: "2026-03-02",
          nextDueDate: "2027-03-02",
          batchNumber: "DH-9914",
          vetName: "Dr. Anita Rao",
          clinicName: "Indiranagar Paws & Whiskers Clinic",
        }),
        addMedication(sample.id, {
          name: "Quarterly Deworming",
          careType: "deworming",
          dosage: "1 chewable tablet",
          frequency: "Every 3 months",
          startDate: "2026-10-10",
          nextDueDate: "2027-01-10",
        }),
        addWeightLog(sample.id, {
          weightKg: 11.9,
          recordedDate: "2026-06-15",
          bcsScore: 5,
          notes: "Summer checkup",
        }),
      ]);
      router.push(`/pets/${sample.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create sample pet.");
    } finally {
      setBusy(false);
    }
  }

  const allAlerts = pets.flatMap((p) =>
    (p.dueSoonAlerts ?? []).map((a) => ({
      petId: p.id,
      petName: p.name,
      ...a,
    })),
  );

  if (authLoading || (!user && loading)) {
    return (
      <div className="container" style={{ padding: "60px 20px", textAlign: "center" }}>
        Loading your PetCare Hub…
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "32px 20px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          flexWrap: "wrap",
          gap: 14,
          marginBottom: 24,
        }}
      >
        <div>
          <h1 style={{ margin: "0 0 6px", fontSize: "1.9rem", letterSpacing: "-0.03em" }}>
            Your pets &amp; Health Passports
          </h1>
          <p style={{ margin: 0, color: "var(--ink-muted)" }}>
            One living health record per pet · {offlineCount} saved offline on this device
          </p>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link href="/offline" className="btn btn-outline btn-sm">
            ✈️ Offline Copies ({offlineCount})
          </Link>
          <Link href="/clinics" className="btn btn-outline btn-sm">
            🏥 Book Clinic Visit
          </Link>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setShowAdd((v) => !v)}
          >
            {showAdd ? "Close Form" : "+ Add Pet"}
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: 18 }}>
          {error}
        </div>
      )}

      {/* Quick Stats Ribbon */}
      {pets.length > 0 && (
        <div className="grid-4" style={{ marginBottom: 22 }}>
          <div className="card-subtle">
            <div style={{ fontSize: "0.76rem", color: "var(--ink-muted)" }}>Pet Passports</div>
            <div style={{ fontSize: "1.55rem", fontWeight: 800, marginTop: 2 }}>{pets.length}</div>
          </div>
          <div className="card-subtle">
            <div style={{ fontSize: "0.76rem", color: "var(--ink-muted)" }}>Care Reminders</div>
            <div style={{ fontSize: "1.55rem", fontWeight: 800, marginTop: 2, color: allAlerts.length ? "var(--amber-ink)" : undefined }}>
              {allAlerts.length}
            </div>
          </div>
          <div className="card-subtle">
            <div style={{ fontSize: "0.76rem", color: "var(--ink-muted)" }}>Saved Offline</div>
            <div style={{ fontSize: "1.55rem", fontWeight: 800, marginTop: 2, color: "var(--stamp-ink)" }}>
              {offlineCount}
            </div>
          </div>
          <div className="card-subtle">
            <div style={{ fontSize: "0.76rem", color: "var(--ink-muted)" }}>Lost SOS Active</div>
            <div style={{ fontSize: "1.55rem", fontWeight: 800, marginTop: 2, color: pets.some((p) => p.isLost) ? "var(--danger-ink)" : undefined }}>
              {pets.filter((p) => p.isLost).length}
            </div>
          </div>
        </div>
      )}

      {/* Due-soon & Overdue Alerts Banner */}
      {allAlerts.length > 0 && (
        <div className="card-subtle" style={{ marginBottom: 24 }}>
          <div style={{ fontWeight: 700, marginBottom: 10 }}>
            ⏰ Upcoming &amp; overdue care reminders
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {allAlerts.map((a, idx) => (
              <Link
                key={`${a.petId}-${idx}`}
                href={`/pets/${a.petId}`}
                className={`pill ${a.overdue ? "pill-danger" : "pill-amber"}`}
              >
                ● {a.petName}: {a.label} ({a.overdue ? "Overdue" : "Due"} {formatMonthYear(a.dueDate)})
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Add Pet Form */}
      {showAdd && (
        <form
          onSubmit={handleAddPet}
          className="card"
          style={{ marginBottom: 28, display: "flex", flexDirection: "column", gap: 14 }}
        >
          <h2 style={{ margin: 0, fontSize: "1.2rem" }}>Create a Pet Health Passport</h2>
          <div className="grid-3">
            <div className="field">
              <label>Pet Name *</label>
              <input
                className="input"
                required
                placeholder="e.g. Biscuit"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Species *</label>
              <select className="select" value={species} onChange={(e) => setSpecies(e.target.value)}>
                <option value="dog">Dog</option>
                <option value="cat">Cat</option>
                <option value="bird">Bird</option>
                <option value="rabbit">Rabbit</option>
                <option value="reptile">Reptile</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="field">
              <label>Breed</label>
              <input
                className="input"
                placeholder="Beagle / Indie / Persian"
                value={breed}
                onChange={(e) => setBreed(e.target.value)}
              />
            </div>
          </div>

          <div className="grid-4">
            <div className="field">
              <label>Sex</label>
              <select className="select" value={sex} onChange={(e) => setSex(e.target.value)}>
                <option value="unknown">Unspecified</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
            <div className="field">
              <label>Date of Birth</label>
              <input type="date" className="input" value={dob} onChange={(e) => setDob(e.target.value)} />
            </div>
            <div className="field">
              <label>Current Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                className="input"
                placeholder="12.4"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Microchip # (ISO 15-digit)</label>
              <input
                className="input"
                placeholder="900118001234417"
                value={microchipNumber}
                onChange={(e) => setMicrochipNumber(e.target.value)}
              />
            </div>
          </div>

          <div className="grid-3">
            <div className="field">
              <label>Allergies (comma-separated)</label>
              <input
                className="input"
                placeholder="Chicken, Dust mites"
                value={allergiesText}
                onChange={(e) => setAllergiesText(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Primary Veterinarian</label>
              <input
                className="input"
                placeholder="Dr. Anita Rao"
                value={primaryVetName}
                onChange={(e) => setPrimaryVetName(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Emergency Contact Phone</label>
              <input
                className="input"
                placeholder="+91 98765 43210"
                value={emergencyContactPhone}
                onChange={(e) => setEmergencyContactPhone(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={neutered}
                onChange={(e) => setNeutered(e.target.checked)}
              />
              <span style={{ fontSize: "0.9rem" }}>Spayed / Neutered</span>
            </label>
            <div style={{ display: "flex", gap: 10 }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowAdd(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
                {busy ? "Creating…" : "Create Pet Passport"}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Pet Cards Grid */}
      {loading ? (
        <div className="card-subtle">Loading pet records…</div>
      ) : pets.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "48px 24px" }}>
          <div style={{ fontSize: "2.6rem", marginBottom: 10 }}>🐾</div>
          <h2 style={{ margin: "0 0 8px" }}>Add your first pet</h2>
          <p style={{ color: "var(--ink-muted)", maxWidth: 420, margin: "0 auto 20px" }}>
            Start a Health Passport with their microchip, allergies, vaccines, and care schedule.
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <button type="button" className="btn btn-primary" onClick={() => setShowAdd(true)}>
              + Add your first pet
            </button>
            <button
              type="button"
              className="btn btn-outline"
              disabled={busy}
              onClick={handleLoadSamplePet}
            >
              {busy ? "Creating Biscuit…" : "🐶 Try Sample Passport (Biscuit)"}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid-2">
          {pets.map((pet) => (
            <Link
              key={pet.id}
              href={`/pets/${pet.id}`}
              className="card card-interactive"
              style={{ display: "flex", flexDirection: "column", gap: 16 }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <PetAvatar species={pet.species} name={pet.name} avatarUrl={pet.avatarUrl} size={60} />
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <span style={{ fontSize: "1.28rem", fontWeight: 800 }}>{pet.name}</span>
                      {pet.isLost && <span className="pill pill-danger">🚨 LOST SOS</span>}
                    </div>
                    <div style={{ color: "var(--ink-muted)", fontSize: "0.9rem" }}>
                      {pet.breed}
                      {pet.dob ? `, ${formatAgeFromDob(pet.dob)}` : ""} · {pet.passportCode}
                    </div>
                  </div>
                </div>
                <span className="btn btn-soft btn-sm">Open Passport →</span>
              </div>

              <div
                className="grid-4"
                style={{
                  padding: "10px 12px",
                  borderRadius: 12,
                  background: "var(--surface-2)",
                  fontSize: "0.82rem",
                }}
              >
                <div>
                  <div style={{ color: "var(--ink-muted)", fontSize: "0.74rem" }}>Weight</div>
                  <div style={{ fontWeight: 700 }}>{pet.weightKg ? `${pet.weightKg} kg` : "—"}</div>
                </div>
                <div>
                  <div style={{ color: "var(--ink-muted)", fontSize: "0.74rem" }}>Microchip</div>
                  <div style={{ fontWeight: 700 }}>
                    {pet.microchipNumber ? `ends ${pet.microchipNumber.slice(-4)}` : "None"}
                  </div>
                </div>
                <div>
                  <div style={{ color: "var(--ink-muted)", fontSize: "0.74rem" }}>Allergies</div>
                  <div style={{ fontWeight: 700, color: pet.allergies.length ? "var(--danger-ink)" : undefined }}>
                    {pet.allergies.length ? pet.allergies[0] : "None"}
                  </div>
                </div>
                <div>
                  <div style={{ color: "var(--ink-muted)", fontSize: "0.74rem" }}>Active Care</div>
                  <div style={{ fontWeight: 700 }}>{pet.activeCareCount ?? 0} schedules</div>
                </div>
              </div>

              {/* Latest Vaccination Stamps Preview */}
              {pet.vaccinationsPreview && pet.vaccinationsPreview.length > 0 ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {pet.vaccinationsPreview.slice(0, 2).map((v, i) => (
                    <div
                      key={v.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 10,
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>{v.vaccineName}</div>
                        <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>
                          {v.nextDueDate ? `Next due ${formatMonthYear(v.nextDueDate)}` : `Given ${formatStampDate(v.administeredDate)}`}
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
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: "0.86rem", color: "var(--ink-muted)" }}>
                  No vaccinations recorded yet — open passport to add your first dose.
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
