"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export const REPLAY_INTRO_EVENT = "petcare:replay-intro";
const SESSION_KEY = "petcare_splash_intro_seen_v1";

/** Dispatches the global event to replay the cinematic PetCare Hub splash intro. */
export function triggerReplayIntro(): void {
  if (typeof window !== "undefined") {
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.dispatchEvent(new CustomEvent(REPLAY_INTRO_EVENT));
  }
}

/** Synthesizes a subtle cinematic studio opener chord when replayed interactively. */
function playCinemaChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    if (ctx.state === "suspended") {
      void ctx.resume();
    }
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.13, now + 0.42);
    master.gain.exponentialRampToValueAtTime(0.055, now + 1.55);
    master.gain.exponentialRampToValueAtTime(0.0001, now + 3.0);
    master.connect(ctx.destination);

    // Warm cinematic triad swell (C3 + G3 + C4 + E4 shimmer)
    const voices: { freq: number; type: OscillatorType; vol: number }[] = [
      { freq: 130.81, type: "sine", vol: 0.4 },
      { freq: 196.0, type: "triangle", vol: 0.22 },
      { freq: 261.63, type: "sine", vol: 0.3 },
      { freq: 329.63, type: "sine", vol: 0.16 },
      { freq: 523.25, type: "sine", vol: 0.1 },
    ];
    for (const v of voices) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = v.type;
      osc.frequency.setValueAtTime(v.freq, now);
      g.gain.setValueAtTime(v.vol, now);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + 3.1);
    }
  } catch {
    // Gracefully skip if browser blocks Web Audio autoplay
  }
}

/**
 * Full-screen cinematic opening splash animation (HBO / Netflix inspired)
 * featuring the PetCare Hub marigold paw emblem, radiant lavender-gold solar flare,
 * concentric light ripples, metallic sheen sweep, and passport stamp pop-in.
 */
export function SplashIntro() {
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [runId, setRunId] = useState(0);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const dismiss = useCallback(() => {
    clearTimers();
    setExiting(true);
    const t = window.setTimeout(() => {
      setVisible(false);
      setExiting(false);
    }, 520);
    timersRef.current.push(t);
  }, [clearTimers]);

  const startIntro = useCallback(
    (withAudio: boolean) => {
      clearTimers();
      setExiting(false);
      setRunId((n) => n + 1);
      setVisible(true);

      if (withAudio) {
        playCinemaChime();
      }

      const exitTimer = window.setTimeout(() => {
        setExiting(true);
      }, 2850);

      const hideTimer = window.setTimeout(() => {
        setVisible(false);
        setExiting(false);
      }, 3550);

      timersRef.current.push(exitTimer, hideTimer);
    },
    [clearTimers],
  );

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const alreadySeen = window.sessionStorage.getItem(SESSION_KEY) === "1";

    if (!alreadySeen && !reducedMotion) {
      window.sessionStorage.setItem(SESSION_KEY, "1");
      startIntro(false);
    }

    const handleReplay = () => {
      startIntro(true);
    };
    window.addEventListener(REPLAY_INTRO_EVENT, handleReplay);
    return () => {
      window.removeEventListener(REPLAY_INTRO_EVENT, handleReplay);
      clearTimers();
    };
  }, [startIntro, clearTimers]);

  if (!visible) return null;

  return (
    <div
      key={runId}
      className={`pp-splash ${exiting ? "pp-splash-exit" : ""}`}
      role="dialog"
      aria-label="PetCare Hub opening animation"
      aria-modal="true"
    >
      {/* Theater vignette, radiant marigold-lavender flare & vertical cinema beam */}
      <div className="pp-splash-flare" aria-hidden="true" />
      <div className="pp-splash-beam" aria-hidden="true" />

      {/* Concentric HBO-style light ripples */}
      <div className="pp-splash-ring pp-splash-ring-1" aria-hidden="true" />
      <div className="pp-splash-ring pp-splash-ring-2" aria-hidden="true" />
      <div className="pp-splash-ring pp-splash-ring-3" aria-hidden="true" />

      {/* Ambient rising golden sparkles */}
      <div className="pp-splash-sparks" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>

      {/* Center Logo Stage */}
      <div className="pp-splash-stage">
        <div className="pp-splash-medallion">
          <div className="pp-splash-halo" aria-hidden="true" />
          <div className="pp-splash-logo-wrap">
            <svg
              className="pp-splash-logo"
              viewBox="0 0 64 64"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="ppPawGold" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ffe18c" />
                  <stop offset="50%" stopColor="#f2b134" />
                  <stop offset="100%" stopColor="#d98719" />
                </linearGradient>
              </defs>
              <circle cx="17" cy="25" r="5.6" fill="url(#ppPawGold)" />
              <circle cx="27" cy="16.5" r="5.6" fill="url(#ppPawGold)" />
              <circle cx="38.5" cy="17" r="5.6" fill="url(#ppPawGold)" />
              <circle cx="47.5" cy="26" r="5.6" fill="url(#ppPawGold)" />
              <path
                d="M32 28c-8.2 0-15.4 6.8-15.4 14.4 0 5 3.8 8.2 8.5 8.2 2.9 0 4.8-1.1 6.9-1.1s4 1.1 6.9 1.1c4.7 0 8.5-3.2 8.5-8.2C47.4 34.8 40.2 28 32 28z"
                fill="url(#ppPawGold)"
              />
            </svg>
            <div className="pp-splash-sheen" aria-hidden="true" />
          </div>
        </div>

        <div className="pp-splash-wordmark">PetCare Hub</div>
        <div className="pp-splash-subtitle">
          PET PASSPORT &nbsp;·&nbsp; HEALTH RECORDS &nbsp;·&nbsp; CLINIC CARE
        </div>
        <div className="pp-splash-stamp">OFFICIAL DIGITAL PET PASSPORT</div>
      </div>

      <button type="button" className="pp-splash-skip" onClick={dismiss}>
        Skip Intro →
      </button>
    </div>
  );
}
