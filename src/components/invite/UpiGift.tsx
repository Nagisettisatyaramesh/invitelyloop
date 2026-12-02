"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";

// A UPI gift that works on every guest's device: the app button opens the UPI app chooser on
// Android (iPhone has no common handler for upi:// links), a QR code any UPI app can scan
// covers iPhones and laptops, and the ID can be copied for paying by hand.
export function UpiGift({ upiId, payee, payLabel }: { upiId: string; payee: string; payLabel: string }) {
  // The UPI ID keeps its plain "@": some UPI apps read an encoded %40 literally and fail.
  const uri = `upi://pay?pa=${encodeURIComponent(upiId).replace(/%40/g, "@")}&pn=${encodeURIComponent(payee)}&cu=INR`;
  const [qr, setQr] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    let live = true;
    void import("qrcode").then(({ toDataURL }) => toDataURL(uri, { margin: 1, width: 320, color: { dark: "#2c1810", light: "#ffffff" } }))
      .then((url) => { if (live) setQr(url); }).catch(() => {});
    return () => { live = false; };
  }, [uri]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(upiId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch { /* the ID stays selectable */ }
  }
  return (
    <div className="flex flex-col items-center gap-4">
      <p className="tnum text-sm">UPI: <span className="accent select-all">{upiId}</span></p>
      {qr && (
        <figure className="m-0 flex flex-col items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} width={168} height={168} alt={`UPI QR code for ${upiId}`} style={{ borderRadius: 10, border: "1px solid color-mix(in srgb, var(--inv-ink) 14%, transparent)", background: "#fff", padding: 6 }} />
          <figcaption className="dim text-xs">Scan with any UPI app</figcaption>
        </figure>
      )}
      <div className="flex flex-wrap justify-center gap-2">
        <a href={uri} className="btn btn-ghost">{payLabel} <span aria-hidden="true">↗</span></a>
        <button type="button" className="btn btn-ghost" onClick={copy}>
          {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />} {copied ? "Copied" : "Copy UPI ID"}
        </button>
      </div>
    </div>
  );
}
