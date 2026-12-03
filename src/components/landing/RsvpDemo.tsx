"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Link from "@/components/Link";
import { ArrowRight, Check } from "lucide-react";
import { guestSteps, LivePhone, type Reply } from "./LivePhone";
import { FEATURES } from "@/lib/features";
import styles from "@/app/landing.module.css";

const views = ["Guest view", "Host view"] as const;
// Without guest replies there is no blessing step and no host view of replies (see FEATURES).
const journey = FEATURES.replies ? guestSteps : guestSteps.filter(({ key }) => key !== "blessings");
const rsvpStep = guestSteps.length - 1;

export function RsvpDemo() {
  const [view, setView] = useState(0);
  const [step, setStep] = useState(0);
  const [reply, setReply] = useState<Reply | null>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const steps = useRef<(HTMLButtonElement | null)[]>([]);
  const response = useRef<HTMLHeadingElement>(null);
  const replyAnchor = useRef<HTMLDivElement>(null);

  function selectView(next: number) {
    setView(next);
    tabs.current[next]?.focus({ preventScroll: true });
  }

  function selectWithKey(event: KeyboardEvent<HTMLButtonElement>) {
    const keys: Record<string, number> = { ArrowLeft: 1 - view, ArrowRight: 1 - view, Home: 0, End: 1 };
    const next = keys[event.key];
    if (typeof next !== "number") return;
    event.preventDefault();
    selectView(next);
  }

  function selectStep(index: number) {
    setStep(index);
    steps.current[index]?.focus({ preventScroll: true });
  }

  function setSampleReply(next: Reply | null) {
    setReply(next);
    replyAnchor.current?.focus({ preventScroll: true });
  }

  return (
    <div>
      <div className={styles.demoHeader}>
        <h2 id="experience-title">{FEATURES.replies ? <>For hosts <em>and</em> guests</> : <>What your guests <em>see</em></>}</h2>
        {FEATURES.replies && <div className={styles.tabs} role="tablist" aria-label="Invitation preview">
          {views.map((label, index) => (
            <button key={label} ref={node => { tabs.current[index] = node; }} type="button" role="tab"
              id={`view-tab-${index}`} aria-selected={view === index} aria-controls={`view-panel-${index}`}
              tabIndex={view === index ? 0 : -1} onClick={() => selectView(index)} onKeyDown={selectWithKey}>
              {label}
            </button>
          ))}
        </div>}
      </div>
      <div className={styles.demoPanels} data-view={view === 0 ? "guest" : "host"}>
        <div id="view-panel-0" role={FEATURES.replies ? "tabpanel" : undefined} aria-labelledby={FEATURES.replies ? "view-tab-0" : undefined} inert={view !== 0} className={styles.demoPanel}>
          <div className={styles.demoCopy}>
            <h3>From the first message <br className={styles.demoBreak} />{FEATURES.replies ? "to family blessings" : "to the big day"}</h3>
            <ol className={styles.journeySteps} aria-label="Guest journey">
              {journey.map(({ key, label }, index) => (
                <li key={key}>
                  <button ref={node => { steps.current[index] = node; }} type="button" onClick={() => setStep(index)}
                    aria-current={step === index ? "step" : undefined} aria-describedby={step === index ? "guest-step-detail" : undefined}>
                    <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{label}
                    <ArrowRight size={17} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ol>
            <p id="guest-step-detail" aria-live="polite" className={styles.journeyDescription}>{journey[step].detail}</p>
            <Link href="/templates/telugu-mandapam" className={styles.demoLink}>Open the full invitation <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <div className={styles.journeyStage} ref={replyAnchor} tabIndex={-1} aria-label="Sample guest invitation">
            <LivePhone step={journey[step].key} reply={reply} onReply={setSampleReply} onNext={() => selectStep(Math.min(step + 1, journey.length - 1))} onHost={() => {
              setView(1);
              requestAnimationFrame(() => response.current?.focus({ preventScroll: true }));
            }} />
          </div>
        </div>
        {FEATURES.replies && <div id="view-panel-1" role="tabpanel" aria-labelledby="view-tab-1" inert={view !== 1} className={styles.demoPanel}>
          <div className={styles.demoCopy}>
            <h3>Keep every blessing</h3>
            <p className={styles.hostIntro}>Update ceremony timings anytime and read warm wishes from family and friends in one place. Try sending a blessing in Guest view to see it appear live.</p>
            <button type="button" className={styles.demoLink} onClick={() => { setStep(rsvpStep); selectView(0); }}>
              Try sending a blessing <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
          <div className={styles.journeyStage}>
            <div className={styles.hostCard}>
              <header><p>Nikhil &amp; Sravya · 28 February 2027</p><h3 tabIndex={-1} ref={response}>Family Wish Book</h3></header>
              <dl className={styles.hostDetails}>
                <div><dt>Wishes</dt><dd>{reply ? 3 : 2}</dd></div>
                <div><dt>Ceremonies</dt><dd>3</dd></div>
                <div><dt>Status</dt><dd>Live</dd></div>
              </dl>
              <ul className={styles.hostResponses} aria-label="Sample family wishes">
                <li><span>Ramesh Uncle</span><span data-reply="yes"><Check size={14} aria-hidden="true" /> Happy married life!</span></li>
                <li><span>Anita &amp; family</span><span data-reply="yes"><Check size={14} aria-hidden="true" /> Lifetime of joy!</span></li>
                <li><span>You</span><span data-reply={reply ? "yes" : undefined} aria-live="polite">{reply && <Check size={14} aria-hidden="true" />}{reply ?? "Send a blessing in Guest view"}</span></li>
              </ul>
              <Link href="/templates/telugu-mandapam/customize" className={styles.demoLink}>Try the invitation editor <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
          </div>
        </div>}
      </div>
    </div>
  );
}
