"use client";

const SPECIES_THEME: Record<string, { emoji: string; bg: string }> = {
  dog: { emoji: "🐶", bg: "#c9f2dc" },
  cat: { emoji: "🐱", bg: "#fde4cf" },
  bird: { emoji: "🦜", bg: "#d9ecff" },
  rabbit: { emoji: "🐰", bg: "#f5d8f0" },
  reptile: { emoji: "🦎", bg: "#dff5c8" },
  other: { emoji: "🐾", bg: "#eaddff" },
};

export function PetAvatar({
  species,
  name,
  avatarUrl,
  size = 56,
}: {
  species: string;
  name: string;
  avatarUrl?: string | null;
  size?: number;
}) {
  const theme = SPECIES_THEME[species.toLowerCase()] ?? SPECIES_THEME.other!;
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        width={size}
        height={size}
        style={{
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.28),
          objectFit: "cover",
          flexShrink: 0,
          border: "1px solid var(--line)",
        }}
      />
    );
  }
  return (
    <div
      aria-label={name}
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.28),
        background: theme.bg,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: Math.round(size * 0.54),
        flexShrink: 0,
        boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.08)",
      }}
    >
      {theme.emoji}
    </div>
  );
}

/** Formats ISO date `YYYY-MM-DD` to passport stamp style e.g. `14 JAN 26`. */
export function formatStampDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  const day = d.getUTCDate();
  const mon = d.toLocaleString("en-US", { month: "short", timeZone: "UTC" }).toUpperCase();
  const yr = String(d.getUTCFullYear()).slice(-2);
  return `${day} ${mon} ${yr}`;
}

export function formatMonthYear(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
}

export function formatAgeFromDob(dob: string | null | undefined): string {
  if (!dob) return "";
  const birth = Date.parse(dob);
  if (Number.isNaN(birth)) return "";
  const months = Math.max(0, Math.floor((Date.now() - birth) / (30.44 * 86_400_000)));
  if (months < 12) return `${months} mo`;
  const years = Math.floor(months / 12);
  return `${years} ${years === 1 ? "year" : "years"}`;
}
