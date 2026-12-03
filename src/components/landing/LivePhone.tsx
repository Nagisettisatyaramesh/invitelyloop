"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, CalendarPlus, Check, MapPin, Phone } from "lucide-react";
import { Countdown } from "@/components/invite/Countdown";
import { calendarUrl } from "@/lib/format";
import { MANDAPAM_ARTWORK, artworkSrcSet } from "@/lib/mandapam-artwork";
import { dissolveField } from "@/lib/dissolve";
import styles from "@/app/landing.module.css";

export const guestSteps = [
  { key: "link", label: "Receive the link", detail: "See how a shared invitation looks in the family WhatsApp group." },
  { key: "open", label: "Open the invitation", detail: "Break the wax seal to reveal the illustrated invitation with music." },
  { key: "details", label: "Check the details", detail: "See ceremony timings, save the date, or open Google Maps directions." },
  { key: "blessings", label: "Leave a blessing", detail: "Send a warm wish in the family Wish Book. No account or form needed." },
] as const;

type Step = (typeof guestSteps)[number]["key"];
// The blessing the visitor wrote in the sample Wish Book.
export type Reply = string;
const SUGGESTIONS = ["Wishing you a lifetime of joy!", "Congratulations to both families!"];
const date = "2027-02-28T10:30:00+05:30";
const venue = "Mandara Convention, Hyderabad";

export function LivePhone({ step, reply, onReply, onNext, onHost }: {
  step: Step;
  reply: Reply | null;
  onReply: (reply: Reply | null) => void;
  onNext: () => void;
  onHost: () => void;
}) {
  const [opening, setOpening] = useState(false);
  const [draft, setDraft] = useState("");
  const wishField = useRef<HTMLTextAreaElement>(null);
  // On a short window the phone scales down as one piece (frame and contents together), so its
  // contents keep their proportions instead of being squeezed into a smaller screen.
  const device = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = device.current;
    if (!el) return;
    const fit = () => {
      const natural = 560; // the phone's full height in CSS pixels
      const room = window.innerHeight - 215; // the section's heading and spacing take the rest
      el.style.zoom = String(Math.max(.62, Math.min(1, room / natural)));
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  const openSeal = () => {
    if (opening) return;
    setOpening(true);
    // The seal lifts and the envelope opens before the invitation's details appear.
    window.setTimeout(() => {
      setOpening(false);
      onNext();
    }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 850);
  };
  return (
    <div ref={device} className={styles.journeyDevice}>
      <div className={styles.journeyScreen} key={step} data-step={step} style={step === "open" ? { "--journey-cover": `url("${MANDAPAM_ARTWORK.temple}")` } as CSSProperties : undefined}>
        {step === "link" && (
          <>
            <header className={styles.journeyTop}><span>NS</span><strong>Family chat</strong></header>
            {/* The conversation sits at the foot of the screen, as in WhatsApp: the invitation,
                then the family replying to it. */}
            <div className={styles.journeyThread}>
              <div className={styles.journeyChat}>
                <b className={styles.journeySender}>Nikhil</b>
                <p>We’re getting married! Join us in Hyderabad this February.</p>
                <button type="button" onClick={onNext} className={styles.journeyShare}>
                  <img src={MANDAPAM_ARTWORK.temple} srcSet={artworkSrcSet(MANDAPAM_ARTWORK.temple)} sizes="260px" alt="" loading="lazy" decoding="async" />
                  <span><strong>Nikhil &amp; Sravya</strong><small>28 February 2027 · Hyderabad</small></span>
                  <span>Open invitation <ArrowRight size={14} aria-hidden="true" /></span>
                </button>
                <time className={styles.journeyTime}>10:24</time>
              </div>
              <p className={styles.journeyReplyBubble}><b>Lakshmi Aunty</b>Congratulations to you both! 🙏<time>10:26</time></p>
              <p className={styles.journeyReplyBubble}><b>Ravi</b>Booking my tickets already 🎉<time>10:31</time></p>
            </div>
          </>
        )}
        {step === "open" && (
          <>
            <div className={styles.journeyInvite}>
              <p>Together with our families</p>
              <strong>Nikhil <i>&amp;</i> Sravya</strong>
              <p>28 February 2027</p>
            </div>
            <button type="button" className={styles.journeySeal} onClick={openSeal} data-opening={opening || undefined} disabled={opening}>
              <span aria-hidden="true">N &amp; S</span>
              Open the seal
            </button>
          </>
        )}
        {step === "details" && (
          <>
            <header className={styles.journeyPageHeading}>
              <p>Nikhil &amp; Sravya</p>
              <h3>Wedding day</h3>
              <span>Sunday, 28 February 2027</span>
            </header>
            <dl className={styles.journeySchedule}>
              <div><dt>Muhurtham</dt><dd>10:30 AM · Main Mandapam</dd></div>
              <div><dt>Reception</dt><dd>7:00 PM · Grand Hall</dd></div>
            </dl>
            <div className={styles.journeyCountdown}>
              <Countdown to={date} labels={{ days: "Days", hours: "Hours", minutes: "Min", seconds: "Sec", today: "Today’s the day" }} />
            </div>
            <div className={styles.journeyActions}>
              <a href="https://www.google.com/maps/search/?api=1&query=Gandipet+Hyderabad" target="_blank" rel="noreferrer"><MapPin size={15} aria-hidden="true" /> Directions</a>
              <a href={calendarUrl("Nikhil & Sravya · Muhurtham", date, "2027-02-28T13:00:00+05:30", venue, "")} target="_blank" rel="noreferrer"><CalendarPlus size={15} aria-hidden="true" /> Add to calendar</a>
              <a href="tel:+919876543210"><Phone size={15} aria-hidden="true" /> Call</a>
            </div>
          </>
        )}
        {step === "blessings" && (
          <>
            <header className={styles.journeyPageHeading}>
              <p>Nikhil &amp; Sravya</p>
              <h3>Send your blessings</h3>
              <span>Family Wish Book</span>
            </header>
            <div className={styles.journeyReply}>
              {reply ? (
                <>
                  <p role="status"><Check size={16} aria-hidden="true" /> “{reply}”</p>
                  <button type="button" className={styles.journeyPrimary} onClick={onHost}>See in Host view <ArrowRight size={15} aria-hidden="true" /></button>
                  <button type="button" className={styles.journeyTextButton} onClick={() => { setDraft(""); onReply(null); }}>Write another wish</button>
                </>
              ) : (
                <form className={styles.journeyWish} onSubmit={async (e) => {
                  e.preventDefault();
                  if (draft.trim().length < 2) return;
                  // The words dissolve away, then the blessing appears as sent.
                  const fade = wishField.current ? dissolveField(wishField.current) : null;
                  await fade?.done;
                  onReply(draft.trim());
                  fade?.restore();
                }}>
                  <label htmlFor="sample-wish" className={styles.journeyWishLabel}>Your blessing</label>
                  <textarea ref={wishField} id="sample-wish" rows={2} maxLength={120} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Write a few words for the couple" />
                  <div className={styles.journeyChips}>
                    {SUGGESTIONS.map((text) => <button key={text} type="button" onClick={() => setDraft(text)}>{text}</button>)}
                  </div>
                  <button type="submit" className={styles.journeyPrimary} disabled={draft.trim().length < 2}>Send blessing</button>
                </form>
              )}
            </div>
            <img className={styles.journeyReplyArt} src={MANDAPAM_ARTWORK.temple} alt="" />
          </>
        )}
      </div>
    </div>
  );
}
