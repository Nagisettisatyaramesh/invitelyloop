"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";

type Device = "android" | "ios" | "other";

// A UPI gift that opens a payment on every guest's device:
// - Android: one upi:// link, which shows the phone's chooser of UPI apps.
// - iPhone: iOS has no shared UPI handler, so each app has its own link (Google Pay, PhonePe,
//   Paytm), each opening that app with the UPI ID and name filled in.
// - Everywhere: a QR code any UPI app can scan, and the ID to copy.
export function UpiGift({ upiId, payee, payLabel }: { upiId: string; payee: string; payLabel: string }) {
  // The UPI ID keeps its plain "@": some UPI apps read an encoded %40 literally and fail.
  const params = `pa=${encodeURIComponent(upiId).replace(/%40/g, "@")}&pn=${encodeURIComponent(payee)}&cu=INR`;
  const uri = `upi://pay?${params}`;
  const [device, setDevice] = useState<Device>("other");
  const [qr, setQr] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const ua = navigator.userAgent;
    const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    setDevice(ios ? "ios" : /Android/i.test(ua) ? "android" : "other");
  }, []);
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
  const apps = [
    { name: "Google Pay", href: `gpay://upi/pay?${params}` },
    { name: "PhonePe", href: `phonepe://pay?${params}` },
    { name: "Paytm", href: `paytmmp://pay?${params}` },
  ];
  return (
    <div className="flex flex-col items-center gap-4">
      <p className="tnum text-sm">UPI: <span className="accent select-all">{upiId}</span></p>
      {device === "android" && <a href={uri} className="btn btn-ghost">{payLabel} <span aria-hidden="true">↗</span></a>}
      {device === "ios" && (
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label={payLabel}>
          {apps.map((app) => <a key={app.name} href={app.href} className="btn btn-ghost">{app.name}</a>)}
        </div>
      )}
      {qr && (
        <figure className="m-0 flex flex-col items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} width={168} height={168} alt={`UPI QR code for ${upiId}`} style={{ borderRadius: 10, border: "1px solid color-mix(in srgb, var(--inv-ink) 14%, transparent)", background: "#fff", padding: 6 }} />
          <figcaption className="dim text-xs">{device === "other" ? "Scan with any UPI app on your phone" : "Or scan with any UPI app"}</figcaption>
        </figure>
      )}
      <button type="button" className="btn btn-ghost" onClick={copy}>
        {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />} {copied ? "Copied" : "Copy UPI ID"}
      </button>
    </div>
  );
}
