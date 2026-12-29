"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth-provider";
import { GoogleAuthButton } from "@/components/google-auth-button";
import { TurnstileWidget } from "@/components/turnstile-widget";
import { registerAccount } from "@/lib/api";

export default function RegisterPage() {
  const { setUser } = useAuth();
  const router = useRouter();
  const [accountType, setAccountType] = useState<"parent" | "vet">("parent");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [password, setPassword] = useState("");
  const [clinicName, setClinicName] = useState("");
  const [vetLicenseNumber, setVetLicenseNumber] = useState("");
  const [vetSpecialization, setVetSpecialization] = useState("");
  const [clinicAddress, setClinicAddress] = useState("");
  const [clinicHours, setClinicHours] = useState("Mon–Sat 9:30 AM – 7:30 PM");
  const [isEmergency24x7, setIsEmergency24x7] = useState(false);

  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileEnabled, setTurnstileEnabled] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const r = new URLSearchParams(window.location.search).get("role");
      if (r === "vet") setAccountType("vet");
    }
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (turnstileEnabled && !turnstileToken) {
      setError("Please complete the Cloudflare verification challenge.");
      return;
    }
    setBusy(true);
    try {
      const user = await registerAccount({
        username: username.trim(),
        displayName: displayName.trim() || username.trim(),
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
        city: city.trim() || undefined,
        password,
        accountType,
        ...(accountType === "vet"
          ? {
              clinicName: clinicName.trim() || undefined,
              vetLicenseNumber: vetLicenseNumber.trim() || undefined,
              vetSpecialization: vetSpecialization.trim() || undefined,
              clinicAddress: clinicAddress.trim() || undefined,
              clinicHours: clinicHours.trim() || undefined,
              isEmergency24x7,
            }
          : {}),
        ...(turnstileToken ? { turnstileToken } : {}),
      });
      setUser(user);
      router.push(user.accountType === "vet" ? "/vet" : "/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create account.");
      setResetKey((k) => k + 1);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 520, padding: "40px 20px" }}>
      <div className="card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div>
          <h1 style={{ margin: "0 0 6px", fontSize: "1.6rem", letterSpacing: "-0.02em" }}>
            Create your PetCare Hub account
          </h1>
          <p style={{ margin: 0, color: "var(--ink-muted)", fontSize: "0.92rem" }}>
            Choose how you&apos;ll use Pet Passport — you can always update your profile later.
          </p>
        </div>

        {/* Role Selector */}
        <div className="grid-2" style={{ gap: 10 }}>
          <button
            type="button"
            className={`btn ${accountType === "parent" ? "btn-primary" : "btn-outline"}`}
            onClick={() => setAccountType("parent")}
          >
            🐾 Pet Parent
          </button>
          <button
            type="button"
            className={`btn ${accountType === "vet" ? "btn-primary" : "btn-outline"}`}
            onClick={() => setAccountType("vet")}
          >
            🩺 Vet / Clinic
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <GoogleAuthButton mode="register" role={accountType} />

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div className="grid-2" style={{ gap: 12 }}>
            <div className="field">
              <label htmlFor="reg-username">Username *</label>
              <input
                id="reg-username"
                className="input"
                required
                placeholder="e.g. priya_k"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="reg-name">Full Name *</label>
              <input
                id="reg-name"
                className="input"
                required
                placeholder={accountType === "vet" ? "Dr. Anita Rao" : "Priya Kapoor"}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </div>
          </div>

          <div className="grid-2" style={{ gap: 12 }}>
            <div className="field">
              <label htmlFor="reg-email">Email</label>
              <input
                id="reg-email"
                type="email"
                className="input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="reg-phone">Phone (for emergency passport)</label>
              <input
                id="reg-phone"
                className="input"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="grid-2" style={{ gap: 12 }}>
            <div className="field">
              <label htmlFor="reg-city">City</label>
              <input
                id="reg-city"
                className="input"
                placeholder="Bengaluru"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="reg-password">Password * (10+ chars, Aa1)</label>
              <input
                id="reg-password"
                type="password"
                className="input"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {accountType === "vet" && (
            <div
              className="card-subtle"
              style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 4 }}
            >
              <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>
                Veterinarian &amp; Clinic Credentials
              </div>
              <div className="grid-2" style={{ gap: 10 }}>
                <div className="field">
                  <label>Clinic Name</label>
                  <input
                    className="input"
                    placeholder="Paws & Whiskers Clinic"
                    value={clinicName}
                    onChange={(e) => setClinicName(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>Vet License / VCI Reg #</label>
                  <input
                    className="input"
                    placeholder="VCI-KA-2019-4412"
                    value={vetLicenseNumber}
                    onChange={(e) => setVetLicenseNumber(e.target.value)}
                  />
                </div>
              </div>
              <div className="field">
                <label>Specialization</label>
                <input
                  className="input"
                  placeholder="Small Animal Medicine, Vaccinations & Travel Health"
                  value={vetSpecialization}
                  onChange={(e) => setVetSpecialization(e.target.value)}
                />
              </div>
              <div className="field">
                <label>Clinic Address</label>
                <input
                  className="input"
                  placeholder="100 Feet Rd, Indiranagar, Bengaluru"
                  value={clinicAddress}
                  onChange={(e) => setClinicAddress(e.target.value)}
                />
              </div>
              <div className="grid-2" style={{ gap: 10, alignItems: "center" }}>
                <div className="field">
                  <label>Hours</label>
                  <input
                    className="input"
                    value={clinicHours}
                    onChange={(e) => setClinicHours(e.target.value)}
                  />
                </div>
                <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", marginTop: 18 }}>
                  <input
                    type="checkbox"
                    checked={isEmergency24x7}
                    onChange={(e) => setIsEmergency24x7(e.target.checked)}
                  />
                  <span style={{ fontSize: "0.88rem" }}>24×7 Emergency Clinic</span>
                </label>
              </div>
            </div>
          )}

          <TurnstileWidget
            action="signup"
            onToken={setTurnstileToken}
            onStatusChange={setTurnstileEnabled}
            resetKey={resetKey}
          />

          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy
              ? "Creating account…"
              : accountType === "vet"
                ? "Create Vet / Clinic Account"
                : "Start my Pet Passport"}
          </button>
        </form>

        <div style={{ textAlign: "center", fontSize: "0.88rem", color: "var(--ink-muted)" }}>
          Already have an account?{" "}
          <Link href="/login" style={{ color: "var(--accent)", fontWeight: 600 }}>
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
