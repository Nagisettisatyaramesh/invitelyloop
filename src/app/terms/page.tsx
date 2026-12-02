import type { Metadata } from "next";
import { Legal, H } from "@/components/landing/Legal";

export const metadata: Metadata = { title: "Terms" };

// Describes the product as it is today (no guest replies). A working draft to be reviewed by a
// legal adviser before the service opens to the public.
export default function Terms() {
  const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "the contact address, which will be published here before launch";
  return (
    <Legal title="Terms" updated="2 December 2026">
      <p>These are the ground rules for using the service. They are a working draft that will be reviewed by a legal adviser before the service opens to the public.</p>

      <section>
        <H>Using the service</H>
        <p>You must be an adult to create an invitation. You sign in with your Google account; keep it secure. You are responsible for what you publish and share through your account.</p>
      </section>

      <section>
        <H>Your content</H>
        <p>What you put into an invitation is yours. You give us permission to store and show it, only so we can run the service for you. You confirm that you have the right to use it. We may remove content that breaks the law or these terms.</p>
      </section>

      <section>
        <H>Sharing with your guests</H>
        <p>Share invitations only with people who would reasonably expect to hear from you. If you write a guest&apos;s name into a personal link, you are responsible for that, and if a guest asks you not to use their name, please don&apos;t.</p>
      </section>

      <section>
        <H>What you must not do</H>
        <ul className="grid list-disc gap-2 ps-6">
          <li>Use the service to send spam, harass anyone, or share unlawful, hateful or deceptive content.</li>
          <li>Impersonate another person, or publish an invitation for an event that is not real.</li>
          <li>Try to break, overload, scrape or get around the limits of the service.</li>
        </ul>
      </section>

      <section>
        <H>The service and its limits</H>
        <p>We work to keep the service available but cannot promise it will never be interrupted or free of mistakes. Keep your own note of the important details of your event. We are not responsible for an event going wrong because a link was not delivered or a message was not read.</p>
      </section>

      <section>
        <H>Free and paid features</H>
        <p>The service is free today. If paid features are introduced, we will say so here first, and what you created for free will stay free.</p>
      </section>

      <section>
        <H>Ending your use</H>
        <p>You can delete your invitations, or your whole account with <em>Delete my account</em> on your dashboard, at any time. We may take down an invitation or suspend an account that breaks these terms.</p>
      </section>

      <section>
        <H>Changes and contact</H>
        <p>If these terms change in a way that matters, we will say so here before it takes effect. Questions: {contact}.</p>
      </section>
    </Legal>
  );
}
