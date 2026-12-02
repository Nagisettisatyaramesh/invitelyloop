import { FEATURES } from "@/lib/features";
import Link from "next/link";
import { api, listOf } from "@/lib/backend/server";
import { EVENT_TYPES, type EventType, type Expense, type Guest, type Invite, type Rsvp, type Task } from "@/lib/types";
import { displayTitle } from "@/lib/themes";
import { normalizeConfig } from "@/lib/invite-config";
import { inviteUrl, shortDate } from "@/lib/format";
import { HomeHero } from "@/components/dashboard/HomeHero";

export default async function DashboardHome() {
  // Events this person owns, co-hosts or was added to the team of, newest first.
  const invites = (await api<Invite[]>("/api/v1/invitely/invites")).data ?? [];

  // The "home screen" summarises one event: the most recent live one, or the most recent draft.
  const primary = invites.find((i) => i.published) ?? invites[0];
  let guests: Guest[] = [];
  let rsvps: Rsvp[] = [];
  let tasks: Task[] = [];
  let expenses: Expense[] = [];
  if (primary) {
    const [g, r, t, e] = await Promise.all([
      listOf(primary.id, "guests"),
      listOf(primary.id, "rsvps"),
      listOf(primary.id, "tasks"),
      listOf(primary.id, "expenses"),
    ]);
    [guests, rsvps, tasks, expenses] = [g, r, t, e];
  }

  const others = primary ? invites.filter((i) => i.id !== primary.id) : invites;

  return (
    <main className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8">
      {primary ? (
        <HomeHero invite={primary} guests={guests} rsvps={rsvps} tasks={tasks} expenses={expenses} />
      ) : (
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-medium">Your events</h1>
            <p className="mt-1 text-sm" style={{ color: "var(--ink-2)" }}>
              Each one gets its own address and guest list.
            </p>
          </div>
          <Link href="/dashboard/new" className="btn-primary">
            New event
          </Link>
        </div>
      )}

      {invites.length === 0 ? (
        <div className="card mt-10 p-10 text-center">
          <p className="text-lg font-medium">Nothing here yet</p>
          <p className="mt-1 text-sm" style={{ color: "var(--ink-2)" }}>
            Create your first event. It takes about two minutes to get a preview.
          </p>
          <Link href="/dashboard/new" className="btn-primary mt-6">
            Create an event
          </Link>
        </div>
      ) : others.length === 0 ? null : (
        <>
          <div className="mt-12 flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-lg font-medium" style={{ color: "var(--ink-2)" }}>
              Your other events
            </h2>
            <Link href="/dashboard/new" className="btn-secondary">
              New event
            </Link>
          </div>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((inv) => {
            const c = normalizeConfig(inv.config, inv.event_type as EventType);
            return (
              <li key={inv.id} className="card flex flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em]" style={{ color: "var(--ink-2)" }}>
                      {EVENT_TYPES[inv.event_type].label}
                    </p>
                    <p className="mt-1 text-lg font-medium">{displayTitle(c) || "Untitled"}</p>
                  </div>
                  <span
                    className="rounded-full px-2.5 py-1 text-xs font-medium"
                    style={{ background: inv.published ? "#e3f3e6" : "var(--paper-2)", color: inv.published ? "#1f6b34" : "var(--ink-2)" }}
                  >
                    {inv.published ? "Live" : "Draft"}
                  </span>
                </div>
                <p className="text-sm" style={{ color: "var(--ink-2)" }}>
                  {shortDate(c.event.dateTime) || "Date not set"}
                </p>
                <a href={inviteUrl(inv.slug)} target="_blank" rel="noopener" className="block truncate py-3 text-sm underline-offset-4 hover:underline">
                  {inviteUrl(inv.slug).replace(/^https?:\/\//, "")}
                </a>
                <div className="mt-auto flex gap-2 pt-2">
                  <Link href={`/dashboard/${inv.id}`} className="btn-primary">
                    Open
                  </Link>
                  <Link href={`/dashboard/${inv.id}/guests`} className="btn-secondary">
                    Guests
                  </Link>
                  {FEATURES.replies && (
                    <Link href={`/dashboard/${inv.id}/rsvps`} className="btn-secondary">
                      RSVPs
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
          </ul>
        </>
      )}
    </main>
  );
}
