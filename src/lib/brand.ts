// The product's name, shown in titles, link previews, the app manifest and the invitation footer.
export const BRAND = "Invite Loop";

// The site's own address (NEXT_PUBLIC_APP_URL, set per environment in .env.production), for
// links and the "Made with" line on cards people download. Change the domain there only.
export const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
export const SITE_HOST = new URL(SITE_URL).host;
