"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

export function QrCodeBadge({ value, size = 148 }: { value: string; size?: number }) {
  const [dataUrl, setDataUrl] = useState<string>("");

  useEffect(() => {
    let active = true;
    void QRCode.toDataURL(value, {
      width: size * 2,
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
          borderRadius: 14,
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
    <img
      src={dataUrl}
      alt={`QR code for ${value}`}
      width={size}
      height={size}
      style={{
        width: size,
        height: size,
        borderRadius: 14,
        background: "#ffffff",
        padding: 4,
        border: "1px solid var(--line)",
      }}
    />
  );
}
