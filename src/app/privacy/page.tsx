import type { Metadata } from "next";
import { Legal, H } from "@/components/landing/Legal";

export const metadata: Metadata = { title: "Privacy" };

// Plain-language and specific on purpose: it describes what the product actually does today
// (Google sign-in, invitations, personal guest links; no guest replies). Update it with the
// product. It is a working draft: have it reviewed by a lawyer for the countries you launch in
// (India's DPDP Act, the EU/UK GDPR) before the service opens to the public.
export default function Privacy() {
  const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "the contact address, which will be published here before launch";
  return (
    <Legal title="Privacy" updated="2 December 2026">
      <p>
        This page explains what we collect, why, who else handles it, how long we keep it, and how you can have it removed. It is a working draft that will be reviewed by a legal adviser before the service opens to the public.
      </p>

      <section>
        <H>Who is who</H>
        <p>
          A <strong>host</strong> signs in and creates an invitation. A <strong>guest</strong> opens the invitation from a link the host shares. Guests do not sign in and do not give us anything.
        </p>
      </section>

      <section>
        <H>What we collect</H>
        <ul className="grid list-disc gap-2 ps-6">
          <li>
            <strong>From hosts, through Google sign-in:</strong> your name, email address and profile picture, as Google shares them. We never see your Google password.
          </li>
          <li>
            <strong>What hosts put into an invitation:</strong> names, dates, ceremony times, venues, a maps link and the wording you write.
          </li>
          <li>
            <strong>Guest names in personal links:</strong> when a host makes a link for one guest, the guest&apos;s name is written into that link so the invitation can greet them. It travels inside the link; we do not keep a guest list.
          </li>
          <li>
            <strong>Usage counts:</strong> how many invitations were made and published, and how many times invitations were opened, per day. These are totals, not tied to any guest.
          </li>
          <li>
            <strong>Automatically:</strong> a sign-in cookie for hosts. Our hosting provider records technical request logs (such as network address and browser) to run and secure the service, and keeps them for a short time. We do not use advertising cookies or trackers.
          </li>
          <li>
            <strong>On your own device:</strong> when you customise a design without signing in, your edits are kept in your browser so you can come back to them. They are not sent to us until you sign in and save.
          </li>
        </ul>
      </section>

      <section>
        <H>Why we use it</H>
        <p>To let hosts sign in, save and publish invitations, to show invitations to the people they are shared with, and to keep the service secure. We do not sell your data, use it for advertising, or send messages to anyone.</p>
      </section>

      <section>
        <H>Who can see it</H>
        <p>
          A draft is visible only to the host who made it. A published invitation is visible to anyone with its link, so share the link only with people you want to invite. Published invitations tell search engines not to list them. Our administrators can see invitations and accounts to run the service and to remove anything that breaks our terms.
        </p>
      </section>

      <section>
        <H>Other companies that handle data for us</H>
        <ul className="grid list-disc gap-2 ps-6">
          <li>Cloudflare, which hosts the site and stores accounts and invitations.</li>
          <li>Google, for sign-in.</li>
          <li>Google Fonts, for some invitation typefaces and Indian scripts. Loading them tells Google your network address. Invite Loop serves the typefaces of its own pages itself.</li>
          <li>Google Maps, only when a guest taps Show map or opens directions. Google then sees that the map was opened.</li>
          <li>WhatsApp, when a host shares an invitation there. That leaves this site and is governed by WhatsApp&apos;s own terms.</li>
        </ul>
      </section>

      <section>
        <H>How long we keep it</H>
        <ul className="grid list-disc gap-2 ps-6">
          <li>
            <strong>Invitations:</strong> until the host deletes them, or deletes their account.
          </li>
          <li>
            <strong>Accounts:</strong> until you delete your account.
          </li>
        </ul>
      </section>

      <section>
        <H>Your choices</H>
        <ul className="grid list-disc gap-2 ps-6">
          <li>
            <strong>Hosts:</strong> you can unpublish or delete any invitation from your dashboard. <em>Delete my account</em>, at the bottom of your dashboard, deletes your account and every invitation in it straight away; links you have shared stop working.
          </li>
          <li>
            <strong>Guests:</strong> if a link names you and you would rather it did not, ask the host for a link without your name.
          </li>
          <li>
            <strong>Everyone:</strong> you can ask to see, correct or delete the personal data we hold about you, or object to how it is used, by writing to {contact}.
          </li>
        </ul>
      </section>

      <section>
        <H>Children</H>
        <p>Hosts must be adults. The service does not ask guests for any details.</p>
      </section>

      <section>
        <H>Where data is stored</H>
        <p>Accounts and invitations are stored by Cloudflare, mainly in the Asia-Pacific region; Cloudflare may serve pages from other countries. Data is protected in transit and at rest.</p>
      </section>

      <section>
        <H>Changes</H>
        <p>If this page changes in a way that matters, we will say so here before it takes effect.</p>
      </section>
    </Legal>
  );
}
