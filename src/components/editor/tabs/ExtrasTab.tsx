"use client";
import { FEATURES } from "@/lib/features";
import { fromLocalInput, toLocalInput } from "@/lib/format";
import { uploadFile } from "../upload";
import { Field } from "../shared";
import type { EditorCtx } from "../shared";

export default function ExtrasTab({ config, patch, invite, busy, setBusy, tz, url }: EditorCtx) {
  return (
    <>
      {FEATURES.replies && <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" className="mt-1" checked={!!config.extras.wishBook} onChange={(e) => patch((c) => ({ ...c, extras: { ...c.extras, wishBook: e.target.checked } }))} />
        <span>
          Wish book
          <span className="block text-xs" style={{ color: "var(--ink-2)" }}>Guests can leave a short wish on the invitation. You can remove any wish from the RSVPs page.</span>
        </span>
      </label>}
      <Field label="Keep it a surprise until" hint="Guests see a countdown until this moment, then the invitation opens. Good for a midnight birthday. Leave empty to open straight away.">
        <div className="flex flex-wrap items-center gap-2">
          <input type="datetime-local" value={toLocalInput(config.extras.unlockAt ?? "")} onChange={(e) => patch((c) => ({ ...c, extras: { ...c.extras, unlockAt: e.target.value ? fromLocalInput(e.target.value, tz) : "" } }))} />
          {config.extras.unlockAt && (
            <button type="button" className="btn-secondary" onClick={() => patch((c) => ({ ...c, extras: { ...c.extras, unlockAt: "" } }))}>
              Clear
            </button>
          )}
        </div>
      </Field>
      <Field label="A note that opens on the day" hint="A short message from you, sealed inside the invitation. Guests can open it only on the day of the event.">
        <textarea rows={3} value={config.texts.dayNote} onChange={(e) => patch((c) => ({ ...c, texts: { ...c.texts, dayNote: e.target.value } }))} placeholder="On the morning of the wedding we will be thinking of you..." />
      </Field>
      <Field label="Opening verse or blessing" hint="Shown above the names. Optional.">
        <textarea rows={3} value={config.texts.verse} onChange={(e) => patch((c) => ({ ...c, texts: { ...c.texts, verse: e.target.value } }))} placeholder="Love is patient, love is kind…" />
      </Field>
      <Field label="Verse source">
        <input value={config.texts.verseSource} onChange={(e) => patch((c) => ({ ...c, texts: { ...c.texts, verseSource: e.target.value } }))} placeholder="1 Corinthians 13:4-8" />
      </Field>
      <Field label="Live update banner" hint="Shown across the top of the invitation. Clear it when the news is old.">
        <input
          value={config.extras.announcement}
          onChange={(e) => patch((c) => ({ ...c, extras: { ...c.extras, announcement: e.target.value } }))}
          placeholder="Update: the muhurat is now at 10:30 sharp"
        />
      </Field>

      <p className="text-sm font-medium">Your story, chapter by chapter</p>
      <p className="-mt-3 text-xs" style={{ color: "var(--ink-2)" }}>
        How you met, the first date, the proposal. Each chapter can have a photo. They appear as a timeline under the short story on the Basics tab.
      </p>
      {config.extras.chapters.map((ch, i) => (
        <div key={i} className="card grid gap-3 p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Chapter title">
              <input value={ch.title} onChange={(e) => patch((c) => ({ ...c, extras: { ...c.extras, chapters: c.extras.chapters.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)) } }))} placeholder="How we met" />
            </Field>
            <Field label="When">
              <input value={ch.date} onChange={(e) => patch((c) => ({ ...c, extras: { ...c.extras, chapters: c.extras.chapters.map((x, j) => (j === i ? { ...x, date: e.target.value } : x)) } }))} placeholder="Summer 2019" />
            </Field>
          </div>
          <Field label="The story">
            <textarea rows={3} value={ch.text} onChange={(e) => patch((c) => ({ ...c, extras: { ...c.extras, chapters: c.extras.chapters.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)) } }))} />
          </Field>
          <Field label="Photo">
            <div className="flex items-center gap-3">
              {ch.photo && <img src={ch.photo} alt="" className="h-16 w-16 rounded object-cover" />}
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  setBusy("chapter");
                  try {
                    const u = await uploadFile("photos", invite.id, f);
                    patch((c) => ({ ...c, extras: { ...c.extras, chapters: c.extras.chapters.map((x, j) => (j === i ? { ...x, photo: u } : x)) } }));
                  } catch (err) {
                    alert(err instanceof Error ? err.message : "Upload failed");
                  } finally {
                    setBusy("");
                  }
                }}
                disabled={busy === "chapter"}
              />
            </div>
          </Field>
          <button type="button" className="btn-secondary w-fit" onClick={() => patch((c) => ({ ...c, extras: { ...c.extras, chapters: c.extras.chapters.filter((_, j) => j !== i) } }))}>
            Remove chapter
          </button>
        </div>
      ))}
      <button type="button" className="btn-secondary w-fit" onClick={() => patch((c) => ({ ...c, extras: { ...c.extras, chapters: [...c.extras.chapters, { title: "", text: "", date: "", photo: "" }] } }))}>
        Add a chapter
      </button>

      <p className="mt-2 text-sm font-medium">Where to stay</p>
      {config.extras.hotels.map((h, i) => (
        <div key={i} className="card grid gap-2 p-4">
          <Field label="Hotel">
            <input value={h.name} onChange={(e) => patch((c) => ({ ...c, extras: { ...c.extras, hotels: c.extras.hotels.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) } }))} />
          </Field>
          <Field label="Note" hint="Distance, rate, booking code">
            <input value={h.note} onChange={(e) => patch((c) => ({ ...c, extras: { ...c.extras, hotels: c.extras.hotels.map((x, j) => (j === i ? { ...x, note: e.target.value } : x)) } }))} />
          </Field>
          <Field label="Link">
            <input value={h.url} onChange={(e) => patch((c) => ({ ...c, extras: { ...c.extras, hotels: c.extras.hotels.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)) } }))} placeholder="https://" />
          </Field>
          <button type="button" className="btn-secondary w-fit" onClick={() => patch((c) => ({ ...c, extras: { ...c.extras, hotels: c.extras.hotels.filter((_, j) => j !== i) } }))}>
            Remove
          </button>
        </div>
      ))}
      <button type="button" className="btn-secondary w-fit" onClick={() => patch((c) => ({ ...c, extras: { ...c.extras, hotels: [...c.extras.hotels, { name: "", note: "", url: "" }] } }))}>
        Add a hotel
      </button>

      <Field label="Travel" hint="Flights, trains, airport pickup. Line breaks are kept.">
        <textarea rows={4} value={config.extras.travel} onChange={(e) => patch((c) => ({ ...c, extras: { ...c.extras, travel: e.target.value } }))} />
      </Field>

      <p className="mt-2 text-sm font-medium">Q &amp; A</p>
      {config.extras.faq.map((f, i) => (
        <div key={i} className="card grid gap-2 p-4">
          <Field label="Question">
            <input value={f.q} onChange={(e) => patch((c) => ({ ...c, extras: { ...c.extras, faq: c.extras.faq.map((x, j) => (j === i ? { ...x, q: e.target.value } : x)) } }))} placeholder="Are kids welcome?" />
          </Field>
          <Field label="Answer">
            <textarea rows={3} value={f.a} onChange={(e) => patch((c) => ({ ...c, extras: { ...c.extras, faq: c.extras.faq.map((x, j) => (j === i ? { ...x, a: e.target.value } : x)) } }))} />
          </Field>
          <button type="button" className="btn-secondary w-fit" onClick={() => patch((c) => ({ ...c, extras: { ...c.extras, faq: c.extras.faq.filter((_, j) => j !== i) } }))}>
            Remove
          </button>
        </div>
      ))}
      <button type="button" className="btn-secondary w-fit" onClick={() => patch((c) => ({ ...c, extras: { ...c.extras, faq: [...c.extras.faq, { q: "", a: "" }] } }))}>
        Add a question
      </button>

      <p className="mt-2 text-sm font-medium">Wedding party</p>
      {config.extras.party.map((p, i) => (
        <div key={i} className="card grid gap-2 p-4">
          <div className="grid gap-2 sm:grid-cols-2">
            <Field label="Name">
              <input value={p.name} onChange={(e) => patch((c) => ({ ...c, extras: { ...c.extras, party: c.extras.party.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) } }))} />
            </Field>
            <Field label="Role">
              <input value={p.role} onChange={(e) => patch((c) => ({ ...c, extras: { ...c.extras, party: c.extras.party.map((x, j) => (j === i ? { ...x, role: e.target.value } : x)) } }))} placeholder="Best man, sister of the bride…" />
            </Field>
          </div>
          <Field label="A line about them">
            <input value={p.note} onChange={(e) => patch((c) => ({ ...c, extras: { ...c.extras, party: c.extras.party.map((x, j) => (j === i ? { ...x, note: e.target.value } : x)) } }))} />
          </Field>
          <Field label="Photo">
            <div className="flex items-center gap-3">
              {p.photo && <img src={p.photo} alt="" className="h-12 w-12 rounded-full object-cover" />}
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (!f) return;
                  setBusy(`party${i}`);
                  try {
                    const u = await uploadFile("photos", invite.id, f);
                    patch((c) => ({ ...c, extras: { ...c.extras, party: c.extras.party.map((x, j) => (j === i ? { ...x, photo: u } : x)) } }));
                  } catch (err) {
                    alert(err instanceof Error ? err.message : "Upload failed");
                  } finally {
                    setBusy("");
                  }
                }}
                disabled={busy === `party${i}`}
              />
            </div>
          </Field>
          <button type="button" className="btn-secondary w-fit" onClick={() => patch((c) => ({ ...c, extras: { ...c.extras, party: c.extras.party.filter((_, j) => j !== i) } }))}>
            Remove
          </button>
        </div>
      ))}
      <button type="button" className="btn-secondary w-fit" onClick={() => patch((c) => ({ ...c, extras: { ...c.extras, party: [...c.extras.party, { name: "", role: "", note: "", photo: "" }] } }))}>
        Add a person
      </button>

      <p className="mt-2 text-sm font-medium">Closing lines</p>
      <Field label="Tagline" hint="A short line shown after the photos, e.g. 'Together, always.'">
        <input value={config.texts.tagline} onChange={(e) => patch((c) => ({ ...c, texts: { ...c.texts, tagline: e.target.value } }))} placeholder="Optional" />
      </Field>
      <Field label="Signature" hint="Shown near the very end, e.g. 'With love, Anna & Joseph'">
        <input value={config.texts.signature} onChange={(e) => patch((c) => ({ ...c, texts: { ...c.texts, signature: e.target.value } }))} placeholder="Optional" />
      </Field>

      <Field label="Hashtag" hint="Shown under the date">
        <input value={config.extras.hashtag} onChange={(e) => patch((c) => ({ ...c, extras: { ...c.extras, hashtag: e.target.value } }))} placeholder="#MeeraWedsArjun" />
      </Field>

      <p className="mt-2 text-sm font-medium">Contacts for guests who get lost</p>
      {config.extras.contacts.map((p, i) => (
        <div key={i} className="grid grid-cols-[1fr,1fr,auto] items-end gap-2">
          <Field label="Name">
            <input value={p.name} onChange={(e) => patch((c) => ({ ...c, extras: { ...c.extras, contacts: c.extras.contacts.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) } }))} />
          </Field>
          <Field label="Phone">
            <input value={p.phone} onChange={(e) => patch((c) => ({ ...c, extras: { ...c.extras, contacts: c.extras.contacts.map((x, j) => (j === i ? { ...x, phone: e.target.value } : x)) } }))} placeholder="+91 98765 43210" />
          </Field>
          <button type="button" className="btn-secondary" aria-label="Remove contact" onClick={() => patch((c) => ({ ...c, extras: { ...c.extras, contacts: c.extras.contacts.filter((_, j) => j !== i) } }))}>
            ×
          </button>
        </div>
      ))}
      <button type="button" className="btn-secondary w-fit" onClick={() => patch((c) => ({ ...c, extras: { ...c.extras, contacts: [...c.extras.contacts, { name: "", phone: "" }] } }))}>
        Add a contact
      </button>

      <p className="mt-2 text-sm font-medium">Live stream</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Stream link" hint="YouTube, Zoom, or any https link">
          <input
            value={config.extras.livestream.url}
            onChange={(e) => patch((c) => ({ ...c, extras: { ...c.extras, livestream: { ...c.extras.livestream, url: e.target.value } } }))}
            placeholder="https://youtube.com/live/..."
          />
        </Field>
        <Field label="Button text">
          <input
            value={config.extras.livestream.label}
            onChange={(e) => patch((c) => ({ ...c, extras: { ...c.extras, livestream: { ...c.extras.livestream, label: e.target.value } } }))}
          />
        </Field>
      </div>

      <p className="mt-2 text-sm font-medium">Gifts</p>
      <Field label="Section title">
        <input
          value={config.extras.gift.title}
          onChange={(e) => patch((c) => ({ ...c, extras: { ...c.extras, gift: { ...c.extras.gift, title: e.target.value } } }))}
        />
      </Field>
      <Field label="Message" hint="Leave both this and the UPI ID empty to hide the section">
        <textarea
          rows={3}
          value={config.extras.gift.note}
          onChange={(e) => patch((c) => ({ ...c, extras: { ...c.extras, gift: { ...c.extras.gift, note: e.target.value } } }))}
          placeholder="Your presence is the gift. If you wish to bless us, you can do so here."
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="UPI ID" hint="Guests on a phone get a Pay with UPI button">
          <input
            value={config.extras.gift.upiId}
            onChange={(e) => patch((c) => ({ ...c, extras: { ...c.extras, gift: { ...c.extras.gift, upiId: e.target.value } } }))}
            placeholder="name@bank"
          />
        </Field>
        <Field label="Name on UPI">
          <input
            value={config.extras.gift.upiName}
            onChange={(e) => patch((c) => ({ ...c, extras: { ...c.extras, gift: { ...c.extras.gift, upiName: e.target.value } } }))}
          />
        </Field>
      </div>
    </>
  );
}
