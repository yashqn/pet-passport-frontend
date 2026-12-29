"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth-provider";
import { GoogleAuthButton } from "@/components/google-auth-button";
import { TurnstileWidget } from "@/components/turnstile-widget";
import { completePasswordReset, loginAccount, requestPasswordReset } from "@/lib/api";

export default function LoginPage() {
  const { setUser } = useAuth();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileEnabled, setTurnstileEnabled] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Forgot password toggle
  const [forgotMode, setForgotMode] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [resetSent, setResetSent] = useState(false);
  const [info, setInfo] = useState<string | null>(null);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (turnstileEnabled && !turnstileToken) {
      setError("Please complete the Cloudflare verification challenge.");
      return;
    }
    setBusy(true);
    try {
      const user = await loginAccount({
        username: username.trim(),
        password,
        ...(turnstileToken ? { turnstileToken } : {}),
      });
      setUser(user);
      router.push(user.accountType === "vet" ? "/vet" : "/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
      setResetKey((k) => k + 1);
    } finally {
      setBusy(false);
    }
  }

  async function handleForgot(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      if (!resetSent) {
        const res = await requestPasswordReset(
          resetEmail.trim(),
          turnstileToken ?? undefined,
        );
        setInfo(res.message);
        setResetSent(true);
      } else {
        await completePasswordReset(resetEmail.trim(), resetCode.trim(), newPassword);
        setInfo("Password updated! You can now sign in with your new password.");
        setForgotMode(false);
        setResetSent(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reset failed.");
      setResetKey((k) => k + 1);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 460, padding: "48px 20px" }}>
      <div className="card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div>
          <h1 style={{ margin: "0 0 6px", fontSize: "1.6rem", letterSpacing: "-0.02em" }}>
            {forgotMode ? "Reset password" : "Sign in to PetCare Hub"}
          </h1>
          <p style={{ margin: 0, color: "var(--ink-muted)", fontSize: "0.92rem" }}>
            {forgotMode
              ? "We’ll send a 6-digit reset code to your account email."
              : "Access your pets’ Health Passports, schedules, and clinic chats."}
          </p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {info && <div className="alert alert-success">{info}</div>}

        {!forgotMode ? (
          <>
            <GoogleAuthButton mode="login" />
            <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div className="field">
                <label htmlFor="username">Username or email</label>
                <input
                  id="username"
                  className="input"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="you@example.com or username"
                />
              </div>

              <div className="field">
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  className="input"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <TurnstileWidget
                action="login"
                onToken={setTurnstileToken}
                onStatusChange={setTurnstileEnabled}
                resetKey={resetKey}
              />

              <button type="submit" className="btn btn-primary" disabled={busy}>
                {busy ? "Signing in…" : "Sign in"}
              </button>
            </form>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "0.86rem",
                color: "var(--ink-muted)",
              }}
            >
              <button
                type="button"
                style={{ background: "none", border: "none", color: "var(--accent)", cursor: "pointer", padding: 0 }}
                onClick={() => setForgotMode(true)}
              >
                Forgot password?
              </button>
              <Link href="/register" style={{ color: "var(--accent)", fontWeight: 600 }}>
                Create account →
              </Link>
            </div>
          </>
        ) : (
          <form onSubmit={handleForgot} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div className="field">
              <label htmlFor="resetEmail">Account email</label>
              <input
                id="resetEmail"
                type="email"
                className="input"
                required
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
              />
            </div>

            {resetSent && (
              <>
                <div className="field">
                  <label htmlFor="resetCode">6-digit code</label>
                  <input
                    id="resetCode"
                    className="input"
                    required
                    maxLength={6}
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="newPassword">New password (10+ chars, upper, lower, number)</label>
                  <input
                    id="newPassword"
                    type="password"
                    className="input"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
              </>
            )}

            {!resetSent && (
              <TurnstileWidget
                action="forgot-password"
                onToken={setTurnstileToken}
                onStatusChange={setTurnstileEnabled}
                resetKey={resetKey}
              />
            )}

            <button type="submit" className="btn btn-primary" disabled={busy}>
              {busy ? "Please wait…" : resetSent ? "Update password" : "Send 6-digit code"}
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setForgotMode(false);
                setResetSent(false);
              }}
            >
              Back to sign in
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
