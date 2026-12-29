"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth-provider";
import { PetAvatar } from "@/components/pet-avatar";
import { fetchChatThreads, fetchThreadMessages, sendThreadMessage } from "@/lib/api";
import type { ChatMessageRecord, ChatThreadSummary } from "@/lib/types";

export default function MessagesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [threads, setThreads] = useState<ChatThreadSummary[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessageRecord[]>([]);
  const [draft, setDraft] = useState("");
  const [wsConnected, setWsConnected] = useState(false);
  const [sending, setSending] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  const loadThreads = useCallback(async () => {
    const list = await fetchChatThreads();
    setThreads(list);
    if (typeof window !== "undefined") {
      const fromQs = new URLSearchParams(window.location.search).get("thread");
      if (fromQs && list.some((t) => t.id === fromQs)) {
        setActiveId(fromQs);
        return;
      }
    }
    if (!activeId && list[0]) setActiveId(list[0].id);
  }, [activeId]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
      return;
    }
    if (user) void loadThreads();
  }, [authLoading, user, router, loadThreads]);

  useEffect(() => {
    if (!activeId) return;
    let cancelled = false;
    void fetchThreadMessages(activeId).then((msgs) => {
      if (!cancelled) setMessages(msgs);
    });

    // Connect real-time ClinicChatRoom Durable Object WebSocket
    const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(`${proto}//${window.location.host}/api/messages/threads/${activeId}/ws`);
    wsRef.current = ws;

    ws.onopen = () => setWsConnected(true);
    ws.onclose = () => setWsConnected(false);
    ws.onmessage = (ev) => {
      try {
        const data = JSON.parse(String(ev.data)) as {
          type?: string;
          message?: ChatMessageRecord;
        };
        if (data.type === "message" && data.message) {
          const incoming = data.message;
          setMessages((prev) =>
            prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming],
          );
        }
      } catch {
        // ignore
      }
    };

    return () => {
      cancelled = true;
      ws.close();
      wsRef.current = null;
      setWsConnected(false);
    };
  }, [activeId]);

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    if (!activeId || !draft.trim()) return;
    const text = draft.trim();
    setDraft("");
    setSending(true);
    try {
      const msg = await sendThreadMessage(activeId, text);
      setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
    } finally {
      setSending(false);
    }
  }

  const activeThread = threads.find((t) => t.id === activeId) ?? null;

  return (
    <div className="container" style={{ padding: "28px 20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <div>
          <h1 style={{ margin: "0 0 4px", fontSize: "1.7rem", letterSpacing: "-0.02em" }}>
            Parent–Vet Messages
          </h1>
          <div style={{ fontSize: "0.86rem", color: "var(--ink-muted)" }}>
            Contextual conversations per pet with live Visit Note Cards ·{" "}
            {wsConnected ? "🟢 Live Durable Object connected" : "Connecting…"}
          </div>
        </div>
        <Link href="/clinics" className="btn btn-outline btn-sm">
          Find a Clinic
        </Link>
      </div>

      {threads.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "48px 24px" }}>
          <h2 style={{ marginTop: 0 }}>No clinic conversations yet</h2>
          <p style={{ color: "var(--ink-muted)", marginBottom: 18 }}>
            Book an appointment or share your pet&apos;s passport with a clinic to open a direct chat
            thread.
          </p>
          <Link href="/clinics" className="btn btn-primary">
            Browse Verified Clinics
          </Link>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(240px, 310px) minmax(0, 1fr)",
            gap: 18,
          }}
        >
          {/* Thread List */}
          <div className="card" style={{ padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
            {threads.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveId(t.id)}
                style={{
                  textAlign: "left",
                  padding: 12,
                  borderRadius: 14,
                  border: "1px solid var(--line)",
                  background: t.id === activeId ? "var(--accent-soft)" : "var(--surface-2)",
                  cursor: "pointer",
                  display: "flex",
                  gap: 10,
                  alignItems: "center",
                }}
              >
                <PetAvatar species={t.petSpecies} name={t.petName} avatarUrl={t.petAvatarUrl} size={42} />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: "0.92rem" }}>
                    {t.petName} · {user?.id === t.vetUserId ? t.parentName : t.vetName}
                  </div>
                  <div
                    style={{
                      fontSize: "0.78rem",
                      color: "var(--ink-muted)",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {t.lastMessagePreview}
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Active Chat Stream */}
          <div className="card" style={{ display: "flex", flexDirection: "column", minHeight: 460 }}>
            {activeThread && (
              <div
                style={{
                  paddingBottom: 12,
                  marginBottom: 14,
                  borderBottom: "1px solid var(--line)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <strong>
                    {activeThread.petName} ({activeThread.petBreed})
                  </strong>
                  <div style={{ fontSize: "0.82rem", color: "var(--ink-muted)" }}>
                    {activeThread.vetName} {activeThread.vetVerified ? "✓" : ""}{" "}
                    {activeThread.clinicName ? `· ${activeThread.clinicName}` : ""}
                  </div>
                </div>
                <Link href={`/pets/${activeThread.petId}`} className="btn btn-soft btn-sm">
                  Open Passport →
                </Link>
              </div>
            )}

            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10, overflowY: "auto", maxHeight: 440, paddingRight: 4 }}>
              {messages.map((m) => {
                const mine = m.senderId === user?.id;
                if (m.messageType === "visit_note_card" && m.payload) {
                  return (
                    <div
                      key={m.id}
                      className="card-subtle"
                      style={{
                        borderColor: "var(--stamp-border)",
                        background: "var(--stamp-bg)",
                        maxWidth: "88%",
                      }}
                    >
                      <div style={{ fontSize: "0.74rem", fontWeight: 800, textTransform: "uppercase", color: "var(--stamp-ink)", marginBottom: 4 }}>
                        🩺 Clinical Visit Note Card · {m.payload.visitDate}
                      </div>
                      <div style={{ fontWeight: 700, marginBottom: 4 }}>
                        Diagnosis: {m.payload.diagnosis}
                      </div>
                      {m.payload.treatmentPlan && (
                        <div style={{ fontSize: "0.86rem", marginBottom: 4 }}>
                          {m.payload.treatmentPlan}
                        </div>
                      )}
                      <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>
                        {m.payload.vetName}
                        {m.payload.weightKg ? ` · Weight: ${m.payload.weightKg} kg` : ""}
                        {m.payload.followUpDate ? ` · Follow-up: ${m.payload.followUpDate}` : ""}
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={m.id}
                    style={{
                      alignSelf: mine ? "flex-end" : "flex-start",
                      maxWidth: "78%",
                      padding: "10px 14px",
                      borderRadius: 16,
                      background: mine ? "var(--accent)" : "var(--surface-2)",
                      color: mine ? "var(--accent-ink)" : "var(--ink)",
                    }}
                  >
                    <div style={{ fontSize: "0.72rem", opacity: 0.78, marginBottom: 3, fontWeight: 700 }}>
                      {m.senderName} ({m.senderRole})
                    </div>
                    <div style={{ fontSize: "0.92rem", whiteSpace: "pre-wrap" }}>{m.content}</div>
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleSend} style={{ display: "flex", gap: 8, marginTop: 14 }}>
              <input
                className="input"
                placeholder="Write a message about this pet…"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              <button type="submit" className="btn btn-primary btn-sm" disabled={sending || !draft.trim()}>
                Send
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
