"use client";
import { useEffect, useRef, useState } from "react";
import { dissolveField } from "@/lib/dissolve";

type Wish = { id: string; name: string; message: string; created_at: string };

const SAMPLE: Wish[] = [
  { id: "s1", name: "Ramesh Uncle & family", message: "Wishing you a lifetime of laughter and good health. See you there!", created_at: "" },
  { id: "s2", name: "Sneha", message: "Cannot wait to celebrate with you both.", created_at: "" },
];

// Guests leave a short wish; everyone who opens the invitation can read them. The host
// can remove any wish from the dashboard.
type WishLabels = { yourName: string; wishLabel: string; sendWish: string; sending: string; wishThanks: string; wishHeading: string };

// heading: false when the section around it already has a title ("Send your blessings").
export function WishBook({ slug, preview, guestName, labels, heading = true }: { slug: string; preview: boolean; guestName: string; labels: WishLabels; heading?: boolean }) {
  const [wishes, setWishes] = useState<Wish[] | null>(preview ? SAMPLE : null);
  const [name, setName] = useState(guestName);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // hidden field: only bots fill it in
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const startedAt = useRef(Date.now());
  const field = useRef<HTMLTextAreaElement>(null);
  const base = `/api/v1/invitely/public/invites/${encodeURIComponent(slug)}/wishes`;

  useEffect(() => {
    if (preview) return;
    fetch(base)
      .then((r) => (r.ok ? (r.json() as Promise<Wish[]>) : []))
      .then(setWishes)
      .catch(() => setWishes([]));
  }, [base, preview]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || name.trim().length < 2 || message.trim().length < 2) return;
    setError("");
    setBusy(true);
    // The words dissolve away as the blessing is sent; they come back if sending fails.
    const fade = field.current ? dissolveField(field.current) : null;
    let added: Wish | null = null;
    if (preview) {
      added = { id: `p${Date.now()}`, name: name.trim(), message: message.trim(), created_at: "" };
      await fade?.done;
    } else {
      const [res] = await Promise.all([
        fetch(base, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ name: name.trim(), message: message.trim(), website, startedAt: startedAt.current }),
        }).catch(() => null),
        fade?.done,
      ]);
      const json = (await res?.json().catch(() => null)) as (Partial<Wish> & { error?: string }) | null;
      if (!res?.ok) {
        fade?.restore();
        setBusy(false);
        return setError(json?.error || "Could not send your wish. Please try again.");
      }
      if (json?.id) added = json as Wish;
    }
    if (added) setWishes((w) => [added, ...(w ?? [])]);
    setMessage("");
    fade?.restore();
    setBusy(false);
    setSent(true);
  }

  return (
    <div className="wish-book grid gap-10 md:grid-cols-12">
      <div className="grid content-start gap-4 md:col-span-5">
        {heading && <h2 className="display text-[clamp(2rem,5vw,3rem)] italic leading-none">{labels.wishHeading}</h2>}
        <form className="grid gap-6" onSubmit={submit}>
          <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }}>
            <label>
              Leave this field empty
              <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </label>
          </div>
          <div className="grid gap-2">
            <label htmlFor="wish-name" className="label">
              {labels.yourName}
            </label>
            <input id="wish-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="name" />
          </div>
          <div className="grid gap-2">
            <label htmlFor="wish-message" className="label">
              {labels.wishLabel}
            </label>
            <textarea ref={field} id="wish-message" rows={3} value={message} onChange={(e) => { setMessage(e.target.value); setSent(false); }} maxLength={600} />
          </div>
          <button type="submit" className="btn w-fit" disabled={busy || name.trim().length < 2 || message.trim().length < 2}>
            {busy ? labels.sending : labels.sendWish}
          </button>
          {sent && <p role="status" className="dim text-sm">{labels.wishThanks}</p>}
          {error && <p role="alert" className="text-sm">{error}</p>}
        </form>
      </div>
      <ul className="grid content-start gap-4 md:col-span-7" aria-label="Wishes">
        {wishes === null && <li className="dim text-sm">Loading wishes</li>}
        {wishes?.length === 0 && <li className="dim text-sm">Be the first to leave a wish.</li>}
        {wishes?.map((w) => (
          <li key={w.id} className="hairline grid gap-2 border p-5">
            <p className="display text-[clamp(1.05rem,2vw,1.3rem)] leading-snug">{w.message}</p>
            <p className="label">{w.name}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
