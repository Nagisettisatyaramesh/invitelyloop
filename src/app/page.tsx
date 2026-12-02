import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarDays, Link2, Mail, MapPin, Music2, Send } from "lucide-react";
import { MANDAPAM_ARTWORK } from "@/lib/mandapam-artwork";
import { Faq } from "@/components/landing/Faq";
import { InvitationCollection } from "@/components/landing/InvitationCollection";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { HeroPreview } from "@/components/landing/HeroPreview";
import { Reveal } from "@/components/landing/Reveal";
import { OpeningStyles } from "@/components/landing/OpeningStyles";
import { RsvpDemo } from "@/components/landing/RsvpDemo";
import { FAQ } from "@/components/landing/data";
import styles from "./landing.module.css";

const title = "Invitely - Beautiful Digital Invitations for Every Celebration";
const description = "Create beautiful online invitations for weddings, birthdays and special celebrations. Share one simple link on WhatsApp with timings, directions and music.";
const createHref = "/templates";

const socialImage = { url: "/og-invitely.png", width: 1200, height: 630, alt: "Invitely digital invitations with a West Godavari courtyard illustration" };
const deploymentUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;

export const metadata: Metadata = {
  title,
  description,
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || (deploymentUrl ? `https://${deploymentUrl}` : "http://localhost:3000")),
  openGraph: { title, description, type: "website", siteName: "Invitely", images: [socialImage] },
  twitter: { card: "summary_large_image", title, description, images: [socialImage] },
};

// Each step is shown as a small paper object that moves a little when the step is hovered:
// a fan of designs, a name card being written, an envelope sending a card out.
const steps = [
  { object: "fan", title: "Choose a design", text: "Find a style that suits your occasion, from a quiet wedding to a lively birthday." },
  { object: "card", title: "Make it yours", text: "Add names, the date, the venue, and any details your guests will need." },
  { object: "envelope", title: "Share on WhatsApp", text: "Send one link to your family group so everyone has the timings, directions and music in one place." },
] as const;

function StepObject({ kind }: { kind: (typeof steps)[number]["object"] }) {
  if (kind === "fan") {
    return (
      <span className={styles.stepFan} aria-hidden="true">
        {(["lotus", "andhra-mangalagiri", "henna"] as const).map((art) => <span key={art} style={{ backgroundImage: `url("${MANDAPAM_ARTWORK[art]}")` }} />)}
      </span>
    );
  }
  if (kind === "card") {
    return (
      <span className={styles.stepCard} aria-hidden="true">
        <span>Meera &amp; Arjun</span>
        <i />
      </span>
    );
  }
  return (
    <span className={styles.stepEnvelope} aria-hidden="true">
      <span className={styles.envBack} />
      <span className={styles.envCard} />
      <span className={styles.envFront} />
    </span>
  );
}

// Small previews beside the hero's link to the template gallery.
const heroThumbs = ["marigold", "anniversary", "housewarming", "baby"] as const;

export default function Landing() {
  return (
    <div className={styles.page}>
      <LandingHeader createHref={createHref} />

      <Reveal>
        <main>
          <section className={`${styles.shell} ${styles.hero}`} aria-labelledby="hero-title">
            <div className={styles.heroCopy}>
              <h1 id="hero-title">An invitation worth <em>opening.</em></h1>
              <p className={styles.intro}>Send a wedding, birthday or celebration invitation with everything guests need in one link: music, ceremony timings and directions.</p>
              <div className={styles.actions}>
                {/* Straight into the studio with the painted Jaipur Haveli design; the gallery is a step away. */}
                <Link href="/templates/jaipur-haveli/customize" className={styles.primary}>Create your invitation</Link>
                <Link href={createHref} className={styles.secondary}>Browse templates</Link>
              </div>
              <p className={styles.occasions}>Weddings <span>✦</span> Engagements <span>✦</span> Housewarmings <span>✦</span> Birthdays</p>
            </div>
            <div className={styles.heroVisual}><HeroPreview /></div>
            <Link href="/templates" className={styles.heroDesigns}>
              <span className={styles.heroThumbs} aria-hidden="true">
                {heroThumbs.map(art => <span key={art} style={{ backgroundImage: `url("${MANDAPAM_ARTWORK[art]}")` }} />)}
              </span>
              <span>See the illustrated collection <ArrowRight size={15} aria-hidden="true" /></span>
            </Link>
          </section>

          <section className={styles.gallerySection} id="templates" aria-labelledby="templates-title">
            <div className={styles.shell}>
              <div className={styles.sectionHeader} data-reveal>
                <div>
                  <h2 id="templates-title">Find your <em>invitation</em></h2>
                </div>
                <Link href="/templates" className={styles.secondary}>Explore all templates</Link>
              </div>
              <InvitationCollection />
            </div>
          </section>

          <section className={`${styles.shell} ${styles.section}`} id="how" aria-labelledby="how-title">
            <div className={styles.centerHeading} data-reveal>
              <h2 id="how-title">From template to <em>guest list</em></h2>
            </div>
            <ol className={styles.steps}>
              {steps.map(({ object, title: stepTitle, text }) => (
                <li key={stepTitle}><StepObject kind={object} /><h3>{stepTitle}</h3><p>{text}</p></li>
              ))}
            </ol>
          </section>

          <OpeningStyles />

          <section className={styles.experience} id="experience" aria-labelledby="experience-title">
            <div className={styles.shell}>
              <RsvpDemo />
            </div>
          </section>

          <section className={`${styles.shell} ${styles.section} ${styles.features}`} id="features" aria-labelledby="features-title">
            <header className={styles.featureHeading} data-reveal>
              <h2 id="features-title">All the details, <em>one link</em></h2>
              <p>Share the invitation in your family chat. Guests can open it for the schedule, directions and music.</p>
            </header>
            <div className={styles.featureGrid}>
              <article className={styles.featureCard}>
                <div className={styles.featureCopy}>
                  <h3><Link2 size={20} strokeWidth={1.65} aria-hidden="true" /> Share the invitation</h3>
                  <p>Send one link on WhatsApp or wherever your guests already chat.</p>
                </div>
                <div className={styles.shareScene}>
                  <div className={styles.sampleStack}>
                    <div className={styles.shareMessage}>
                      <p>Join us for our Roce and dinner in the courtyard.</p>
                      <Link href="/templates/goan-roce" className={styles.shareInvitation}>
                        <div className={styles.shareArtwork} style={{ backgroundImage: `url("${MANDAPAM_ARTWORK.goanRoce}")` }} aria-hidden="true" />
                        <div className={styles.shareDetails}>
                          <div>
                            <strong>Joel &amp; Alina</strong>
                            <span>17 December 2027 · Margao, Goa</span>
                          </div>
                          <ArrowRight size={19} aria-hidden="true" />
                        </div>
                      </Link>
                      <p className={styles.shareReceipt} aria-hidden="true">Delivered <span>✓✓</span></p>
                    </div>
                  </div>
                </div>
              </article>
              <article className={styles.featureCard}>
                <div className={styles.featureCopy}>
                  <h3><CalendarDays size={20} strokeWidth={1.65} aria-hidden="true" /> Give each ceremony its own place</h3>
                  <p>Set the time and venue for each event so guests know where to be.</p>
                </div>
                <div className={styles.scheduleScene}>
                  <div className={styles.sampleStack}>
                    <div className={styles.scheduleCard}>
                      <p className={styles.scheduleTitle}>Wedding weekend</p>
                      <p className={styles.scheduleVenue}><MapPin size={15} aria-hidden="true" /> Mandara Convention, Hyderabad</p>
                      <ol className={styles.scheduleList}>
                        <li>
                          <time dateTime="2027-02-27T16:00:00+05:30"><strong>27</strong> Feb</time>
                          <div><strong>Pellikuthuru</strong><span>4:00 PM · Courtyard Lawn</span></div>
                        </li>
                        <li>
                          <time dateTime="2027-02-28T10:30:00+05:30"><strong>28</strong> Feb</time>
                          <div><strong>Muhurtham</strong><span>10:30 AM · Main Mandapam</span></div>
                        </li>
                        <li>
                          <time dateTime="2027-02-28T19:00:00+05:30"><strong>28</strong> Feb</time>
                          <div><strong>Reception dinner</strong><span>7:00 PM · Grand Hall</span></div>
                        </li>
                      </ol>
                    </div>
                  </div>
                </div>
              </article>
              <article className={styles.featureCard}>
                <div className={styles.featureCopy}>
                  <h3><Mail size={20} strokeWidth={1.65} aria-hidden="true" /> Give guests a personal welcome</h3>
                  <p>Send a personal link that greets guests by name and shows the ceremonies they’re invited to.</p>
                </div>
                <div className={styles.personalScene}>
                  <div className={styles.sampleStack}>
                    {/* On hover the card cycles through three guests: each one's name, the
                        ceremonies they are invited to, and their own link change together. */}
                    <div className={styles.personalSample}>
                      <span>Especially for</span>
                      <strong className={`${styles.personalNames} ${styles.roll}`}>
                        <span>Ramesh &amp; family</span>
                        <span aria-hidden="true">Priya &amp; Arjun</span>
                        <span aria-hidden="true">The Menons</span>
                      </strong>
                      <span className={styles.roll}>
                        <span>Muhurtham · Reception</span>
                        <span aria-hidden="true">Sangeet · Muhurtham · Reception</span>
                        <span aria-hidden="true">Reception</span>
                      </span>
                    </div>
                  </div>
                  <p className={styles.personalLink} aria-hidden="true">
                    <Link2 size={13} strokeWidth={1.8} />
                    <span>invitely.in/aarav-meera/</span>
                    <span className={styles.roll}>
                      <span>ramesh</span>
                      <span>priya-arjun</span>
                      <span>menons</span>
                    </span>
                  </p>
                </div>
              </article>
              <article className={styles.featureCard}>
                <div className={styles.featureCopy}>
                  {/* With guest replies off (FEATURES.replies), this card is about the music alone. */}
                  <h3><Music2 size={20} strokeWidth={1.65} aria-hidden="true" /> Open with music</h3>
                  <p>Choose a song that begins the moment guests open the invitation, with an illustrated reveal.</p>
                </div>
                <div className={styles.wishesScene}>
                  <div className={styles.sampleStack}>
                    <div className={styles.wishesSample}>
                      <p><Music2 size={16} aria-hidden="true" /> Music on opening <span className={styles.musicBars} aria-hidden="true"><i /><i /><i /></span></p>
                      <figure>
                        <blockquote>“The song begins the moment the seal breaks.”</blockquote>
                        <figcaption>Your own song, or a built-in score</figcaption>
                      </figure>
                      <figure className={styles.secondWish} aria-hidden="true">
                        <blockquote>“It plays softly on as they scroll.”</blockquote>
                        <figcaption>One tap to mute</figcaption>
                      </figure>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          </section>

          <section className={styles.pricingSection} id="pricing" aria-labelledby="pricing-title">
            <div className={`${styles.shell} ${styles.accessPanel}`} data-reveal>
              <div>
                <h2 id="pricing-title">Create and share for <em>free.</em></h2>
                <p>Choose an illustrated design, customize your invitation, and share it with every guest without a per-guest fee.</p>
              </div>
              <Link href={createHref} className={styles.primary}>Browse free templates <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
          </section>

          <section className={styles.faqSection} id="faq" aria-labelledby="faq-title">
            <div className={`${styles.shell} ${styles.faqLayout}`}>
              <h2 id="faq-title">Frequently asked <em>questions</em></h2>
              <Faq items={FAQ} />
            </div>
          </section>

          <section className={styles.closing} aria-labelledby="closing-title">
            <div className={`${styles.shell} ${styles.closingCard}`} data-reveal>
              <div className={styles.closingCopy}>
                <h2 id="closing-title">Make it <em>yours.</em></h2>
                <p>Choose an illustration, add your event details, and share your invitation.</p>
                <Link href={createHref} className={styles.primary}>Browse templates <ArrowRight size={17} aria-hidden="true" /></Link>
              </div>
              <div className={styles.closingArtwork} aria-hidden="true" style={{ backgroundImage: `url("${MANDAPAM_ARTWORK.marigold}")` }} />
            </div>
          </section>
        </main>
      </Reveal>

      <LandingFooter />
    </div>
  );
}
