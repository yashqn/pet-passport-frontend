import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="container" style={{ padding: "80px 20px", textAlign: "center" }}>
      <div className="card" style={{ maxWidth: 460, margin: "0 auto" }}>
        <div style={{ fontSize: "2.4rem", marginBottom: 10 }}>🐾</div>
        <h1 style={{ margin: "0 0 8px" }}>Page not found</h1>
        <p style={{ color: "var(--ink-muted)", marginBottom: 20 }}>
          That PetCare Hub link doesn&apos;t exist or the passport was set to private.
        </p>
        <Link href="/" className="btn btn-primary">
          Back to PetCare Hub
        </Link>
      </div>
    </div>
  );
}
