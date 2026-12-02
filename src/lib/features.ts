// Product features that are built but not offered yet. Their code stays in place; turning a
// switch on brings back every screen and link that belongs to it.
export const FEATURES = {
  // Guest replies: RSVP (attending or not, headcount) and the blessings wish book, on the
  // invitation, the landing page, the studio and the host dashboard.
  replies: false,
  // Host accounts (Google sign-in, saved invitations, the dashboard) need the database and
  // Google keys. Without them (the frontend-only deployment) hosts share from the studio: the
  // share link is the invitation. On while developing, or when the build sets
  // NEXT_PUBLIC_ACCOUNTS=on (the Cloudflare deployment does).
  accounts: process.env.NEXT_PUBLIC_ACCOUNTS === "on" || process.env.NODE_ENV === "development",
} as const;
