"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

export function QrCodeBadge({
  value,
  size = 148,
  downloadFileName,
}: {
  value: string;
  size?: number;
  downloadFileName?: string;
}) {
  const [dataUrl, setDataUrl] = useState<string>("");

  useEffect(() => {
    let active = true;
    void QRCode.toDataURL(value, {
      width: size * 3,
      margin: 2,
      color: { dark: "#1d1b20", light: "#ffffff" },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [value, size]);

  if (!dataUrl) {
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: 16,
          background: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#49454f",
          fontSize: "0.78rem",
        }}
      >
        Generating QR…
      </div>
    );
  }

  return (
    <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <img
        src={dataUrl}
        alt={`QR code for ${value}`}
        width={size}
        height={size}
        style={{
          width: size,
          height: size,
          borderRadius: 16,
          background: "#ffffff",
          padding: 6,
          border: "1px solid var(--line)",
          boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
        }}
      />
      {downloadFileName && (
        <a
          href={dataUrl}
          download={downloadFileName}
          className="btn btn-soft btn-sm no-print"
        >
          ⬇ Download Collar QR PNG
        </a>
      )}
    </div>
  );
}
