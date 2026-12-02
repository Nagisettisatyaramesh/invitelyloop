#!/usr/bin/env node
// Hosts and admins end to end, as people use them: a host saves an invitation from the studio,
// edits, publishes and shares it, a guest opens it on a phone; an admin takes it down, switches
// designs, adds one, and bans the host. Runs against a server started with E2E_LOGIN=on.
//
//   BASE=http://localhost:3002 node scripts/e2e/accounts.mjs
import { chromium, devices } from "playwright";

const BASE = process.env.BASE || "http://localhost:3000";
const run = Date.now().toString(36);
const host = `host-${run}@example.test`;
const other = `other-${run}@example.test`;
const admin = `admin-${run}@example.test`;
const failures = [];
const check = (ok, what) => { console.log(`${ok ? "ok  " : "FAIL"} ${what}`); if (!ok) failures.push(what); };

const browser = await chromium.launch();
const desktop = () => browser.newContext({ viewport: { width: 1440, height: 900 } });
const phone = () => browser.newContext({ ...devices["iPhone 14"] });
const signIn = async (page, email, { admin: isAdmin = false, next = "/dashboard" } = {}) =>
  page.goto(`${BASE}/api/test-login?email=${encodeURIComponent(email)}${isAdmin ? "&admin=1" : ""}&next=${encodeURIComponent(next)}`);
const errors = [];
// The test sign-in answers only on localhost (a request naming another host gets a 404).
{
  const url = new URL(`${BASE}/api/test-login?email=x@example.test`);
  const { request } = await import("node:http");
  const status = await new Promise((resolve) => request({ host: url.hostname, port: url.port, path: url.pathname + url.search, headers: { Host: "invites.example.com" } }, (r) => { r.resume(); resolve(r.statusCode); }).on("error", () => resolve(0)).end());
  check(status === 404, "the test sign-in is a 404 for any host but localhost");
}
const watch = (page) => {
  page.on("pageerror", (e) => errors.push(`${page.url()}: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error" && !/favicon|Failed to load resource.*(404|401|403)/.test(m.text())) errors.push(`${page.url()}: ${m.text()}`); });
};

try {
  // ---- Hosts can find sign-in: the header on wide screens, the menu on phones, the footer
  {
    const ctx = await desktop();
    const page = await ctx.newPage();
    await page.goto(`${BASE}/`);
    const headerLink = page.locator("header").getByRole("link", { name: "Sign in", exact: true });
    check(await headerLink.isVisible(), "the home page header has a Sign in link");
    check(await page.locator("footer").getByRole("link", { name: "Sign in" }).count() === 1, "the footer has a Sign in link");
    await headerLink.click();
    await page.waitForURL(/\/login$/);
    check(await page.getByRole("button", { name: "Continue with Google" }).isVisible(), "Sign in opens the Google sign-in page");
    const robots = await page.request.get(`${BASE}/robots.txt`);
    check(/Disallow: \/dashboard/.test(await robots.text()), "robots.txt keeps the dashboard out of search");
    const map = await page.request.get(`${BASE}/sitemap.xml`);
    check(map.status() === 200 && (await map.text()).includes("/templates/jaipur-haveli"), "the sitemap lists the designs");
    await ctx.close();
    const small = await phone();
    const p2 = await small.newPage();
    await p2.goto(`${BASE}/templates`);
    await p2.getByRole("button", { name: "Open navigation" }).click();
    check(await p2.locator("#landing-navigation").getByRole("link", { name: "Sign in" }).isVisible(), "on a phone, Sign in is in the menu");
    check(await p2.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "the phone header does not overflow");
    await small.close();
  }

  // ---- A visitor customizes a design, then signs in to save it
  const hostCtx = await desktop();
  const hp = await hostCtx.newPage();
  watch(hp);
  await hp.goto(`${BASE}/templates/jaipur-haveli/customize`);
  await hp.getByRole("button", { name: "Details", exact: true }).click();
  await hp.fill("#studio-name1", "Aarav");
  await hp.fill("#studio-name2", "Meera");
  await hp.fill("#studio-venue", "Rambagh Palace");
  check(await hp.getByRole("button", { name: "Sign in to save" }).isVisible(), "signed out, the studio offers Sign in to save");
  await hp.getByRole("button", { name: "Sign in to save" }).click();
  await hp.waitForURL(/\/login\?next=/);
  check(true, "Sign in to save goes to sign-in");
  // (Google here in real use; the test sign-in returns to the studio with ?save=1.)
  await signIn(hp, host, { next: "/templates/jaipur-haveli/customize?save=1" });
  await hp.waitForURL(/\/dashboard\/[\w-]+$/, { timeout: 30000 });
  const id = hp.url().split("/").pop();
  check(Boolean(id), "back from sign-in, the kept edits are saved and the invitation opens in the dashboard");
  check(await hp.locator("#studio-name1").inputValue().catch(() => "") === "Aarav" || (await hp.getByRole("button", { name: "Details", exact: true }).click(), await hp.locator("#studio-name1").inputValue()) === "Aarav", "the saved invitation reopens with its names");

  // A couple's design keeps both name fields once saved (it once showed one "Name or event title").
  await hp.getByRole("button", { name: "Start", exact: true }).click();
  check(await hp.getByLabel("Second name", { exact: true }).inputValue().catch(() => "") === "Meera", "the saved invitation's Start tab still has the second name");
  await hp.getByRole("button", { name: "Details", exact: true }).click();
  check(await hp.locator("#studio-name2").inputValue().catch(() => "") === "Meera", "its Details tab still has the second name");

  // ---- Edit and save
  await hp.getByRole("button", { name: "Details", exact: true }).click();
  await hp.fill("#studio-city", "Jaipur");
  check(await hp.getByText("Unsaved changes").isVisible(), "an edit shows Unsaved changes");
  await hp.getByRole("button", { name: "Save", exact: true }).first().click();
  await hp.getByText("Saved", { exact: true }).waitFor();
  check(true, "Save saves");

  // ---- Signed in, the public header leads to the host's invitations instead of "Sign in"
  await hp.goto(`${BASE}/templates`);
  const yours = hp.locator("header").getByRole("link", { name: "Your invitations", exact: true });
  await yours.waitFor({ timeout: 5000 }).catch(() => {});
  check(await yours.isVisible() && (await yours.getAttribute("href")) === "/dashboard", "signed in, the gallery header says Your invitations");
  check(await hp.locator("header").getByRole("link", { name: "Sign in", exact: true }).count() === 0, "signed in, the header has no Sign in");

  // ---- The dashboard: publish, then a guest opens it on a phone
  await hp.goto(`${BASE}/dashboard`);
  const card = hp.locator("li", { hasText: "Aarav" }).first();
  check(await card.getByText("Draft").isVisible(), "the dashboard lists it as a draft");
  const slug = (await card.locator("p", { hasText: "/s/" }).textContent()).trim().replace("/s/", "");
  const guestCtx = await phone();
  const gp = await guestCtx.newPage();
  watch(gp);
  let res = await gp.goto(`${BASE}/s/${slug}`);
  check(res.status() === 404 && await gp.getByText("This invitation isn’t available").isVisible(), "before publishing, guests get 'not available'");
  await card.getByRole("button", { name: "Publish" }).click();
  await card.getByText("Live").waitFor();
  check(true, "Publish makes it live");
  const counted = gp.waitForResponse((r) => r.url().endsWith("/api/opened"), { timeout: 15000 }).then((r) => r.status() === 204, () => false);
  res = await gp.goto(`${BASE}/s/${slug}?g=Ravi`);
  check(res.status() === 200, "a guest opens the published invitation");
  check((await gp.title()).includes("Invitation for Ravi"), "a personal link names the guest in its title");
  check(await counted, "the guest's open is counted");
  const og = await gp.request.get(`${BASE}/s/${slug}/og`);
  check(og.status() === 200 && og.headers()["content-type"]?.includes("image"), "the link-preview image renders");

  // ---- Another host cannot see or change it
  const otherCtx = await desktop();
  const op = await otherCtx.newPage();
  await signIn(op, other);
  res = await op.goto(`${BASE}/dashboard/${id}`);
  check(res.status() === 404, "another host gets 404 on someone else's invitation");
  res = await op.goto(`${BASE}/admin`);
  check(res.status() === 404, "a host gets 404 on /admin");

  // ---- Duplicate and delete
  await hp.goto(`${BASE}/dashboard`);
  await hp.locator("li", { hasText: "Aarav" }).first().getByRole("button", { name: "Duplicate" }).click();
  await hp.waitForFunction(() => document.querySelectorAll("main li").length === 2);
  check(true, "Duplicate adds a second card");
  const copy = hp.locator("li", { hasText: "Draft" }).first();
  await copy.getByRole("button", { name: "Delete", exact: true }).click();
  await copy.getByRole("button", { name: "Delete for good" }).click();
  await hp.waitForFunction(() => document.querySelectorAll("main li").length === 1);
  check(true, "Delete (asked twice) removes the copy");

  // ---- Admin: numbers, take down and restore
  const adminCtx = await desktop();
  const ap = await adminCtx.newPage();
  watch(ap);
  await signIn(ap, admin, { admin: true, next: "/admin" });
  await ap.waitForURL(/\/admin$/);
  check(await ap.getByText("Guest opens").first().isVisible(), "the admin overview shows the numbers");
  await ap.goto(`${BASE}/admin/invites?q=${slug}`);
  const row = ap.locator("tr", { hasText: slug }).first();
  await row.getByRole("button", { name: "Take down" }).click();
  await row.getByRole("button", { name: "Take down now" }).click();
  await row.getByText("Taken down").waitFor();
  res = await gp.goto(`${BASE}/s/${slug}`);
  check(res.status() === 404, "a taken-down invitation is 'not available' to guests");
  // Copying a taken-down invitation cannot bring it back.
  await hp.goto(`${BASE}/dashboard`);
  const downCard = hp.locator("li", { hasText: "Taken down" }).first();
  check(await downCard.isVisible(), "the host sees it marked as taken down");
  await downCard.getByRole("button", { name: "Duplicate" }).click();
  await hp.waitForFunction(() => document.querySelectorAll("main li").length === 2);
  check(await hp.locator("li", { hasText: "Taken down" }).count() === 2 && await hp.getByRole("button", { name: "Publish" }).count() === 0, "a copy of a taken-down invitation is taken down too (no Publish)");
  const copySlug = (await hp.locator("li").nth(0).locator("p", { hasText: "/s/" }).textContent()).trim().replace("/s/", "");
  await row.getByRole("button", { name: "Restore" }).click();
  await row.getByText("Live").waitFor();
  res = await gp.goto(`${BASE}/s/${slug}`);
  check(res.status() === 200, "restore brings it back");

  // ---- Admin: hide a design, add one
  const galleryCount = async () => {
    const page = await guestCtx.newPage();
    await page.goto(`${BASE}/templates`);
    const text = await page.locator("[role=status]", { hasText: "design" }).first().textContent();
    await page.close();
    return Number(text?.match(/(\d+) designs?/)?.[1]);
  };
  const before = await galleryCount();
  await ap.goto(`${BASE}/admin/templates`);
  const jaipur = ap.locator("tr", { hasText: "jaipur" }).first();
  await jaipur.getByRole("button", { name: "Hide" }).click();
  await jaipur.getByText("Hidden").waitFor();
  check(await galleryCount() === before - 1, `hiding a design takes it out of the gallery (${before} -> ${before - 1})`);
  await jaipur.getByRole("button", { name: "Show" }).click();
  await jaipur.getByText("Live", { exact: true }).waitFor();
  check(await galleryCount() === before, "showing it puts it back");

  await ap.goto(`${BASE}/admin/templates/editor`);
  const key = `e2e-${run}`;
  await ap.getByLabel("Template key").fill(key);
  const nameField = ap.getByLabel("Name", { exact: true }).first();
  await nameField.fill(`E2E ${run}`);
  await ap.getByRole("button", { name: "Save design" }).click();
  await ap.getByText(/Saved/).first().waitFor();
  await ap.goto(`${BASE}/admin/templates`);
  const made = ap.locator("tr", { hasText: `E2E ${run}` }).first();
  check(await made.getByText("Draft").isVisible(), "a new design is saved as a draft");
  await made.getByRole("button", { name: "Go live" }).click();
  await made.getByText("Live", { exact: true }).waitFor();
  check(await galleryCount() === before + 1, "going live adds it to the gallery");

  // ---- Admin: ban the host
  await ap.goto(`${BASE}/admin/hosts?q=${host}`);
  const hostRow = ap.locator("tr", { hasText: host });
  await hostRow.getByRole("button", { name: "Ban" }).click();
  await hostRow.getByRole("button", { name: "Ban and sign out" }).click();
  await hostRow.getByText("Banned").waitFor();
  await hp.goto(`${BASE}/dashboard`);
  check(/\/login/.test(hp.url()), "a banned host is signed out");
  res = await hp.goto(`${BASE}/api/test-login?email=${host}`);
  check(res.status() === 403, "a banned host cannot sign in again");
  res = await gp.goto(`${BASE}/s/${slug}`);
  check(res.status() === 404, "a banned host's published invitation is unavailable to guests");
  await ap.goto(`${BASE}/admin/invites?q=${slug}`);
  check(await ap.locator("tr", { hasText: slug }).getByText("Host banned").isVisible(), "the admin list marks it Host banned");
  await ap.goto(`${BASE}/admin/hosts?q=${host}`);
  await ap.locator("tr", { hasText: host }).getByRole("button", { name: "Unban" }).click();
  await ap.locator("tr", { hasText: host }).getByRole("button", { name: "Ban" }).waitFor();
  res = await gp.goto(`${BASE}/s/${slug}`);
  check(res.status() === 200, "unbanning brings the invitation back");
  await ap.locator("tr", { hasText: host }).getByRole("button", { name: "Ban" }).click();
  await ap.locator("tr", { hasText: host }).getByRole("button", { name: "Ban and sign out" }).click();
  await ap.locator("tr", { hasText: host }).getByText("Banned").waitFor();
  await ap.goto(`${BASE}/admin/log`);
  check(await ap.getByText("Banned").first().isVisible(), "the activity log records it");

  // ---- A host deletes their own account (asked twice) and is signed out
  await op.goto(`${BASE}/dashboard`);
  await op.getByRole("button", { name: "Delete my account", exact: true }).click();
  await op.getByRole("button", { name: "Delete my account for good" }).click();
  await op.waitForURL(/\/login\?deleted=1/);
  check(await op.getByText("Your account and its invitations were deleted.").isVisible(), "deleting your own account says so");
  await op.goto(`${BASE}/dashboard`);
  check(/\/login/.test(op.url()), "and it is signed out");
  await op.goto(`${BASE}/`);
  await op.waitForTimeout(500);
  check(await op.locator("header").getByRole("link", { name: "Sign in", exact: true }).isVisible(), "signed out again, the header says Sign in");

  // ---- Admin: delete the host; their invitations go with them
  await ap.goto(`${BASE}/admin/hosts?q=${host}`);
  await ap.locator("tr", { hasText: host }).getByRole("button", { name: "Delete" }).click();
  await ap.locator("tr", { hasText: host }).getByRole("button", { name: /^Delete account and/ }).click();
  await ap.getByText("No hosts match that search.").waitFor();
  res = await gp.goto(`${BASE}/s/${slug}`);
  check(res.status() === 404, "after deleting a host, their published invitation is gone");
  res = await gp.goto(`${BASE}/s/${copySlug}`);
  check(res.status() === 404, "and so is its copy");
} catch (error) {
  failures.push(`crashed: ${error.message.split("\n")[0]}`);
  console.error(error);
} finally {
  await browser.close();
}
for (const e of errors) console.log(`console: ${e.slice(0, 200)}`);
console.log(failures.length ? `\n${failures.length} failed` : "\nall passed");
process.exit(failures.length ? 1 : 0);
