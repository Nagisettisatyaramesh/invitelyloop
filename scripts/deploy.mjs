#!/usr/bin/env node
// Builds and deploys Invite Loop to Cloudflare (npm run deploy), refusing anything that would
// put local settings into the live site.
//
// OpenNext copies the project's .env files into the worker it builds (.env, .env.production,
// .env.local, .env.production.local, and the development ones). Only .env.production is built
// in, and it may hold public NEXT_PUBLIC_* values only. Local settings belong in .dev.vars (npm run preview) and
// .env.development.local (npm run dev); live secrets are set with `wrangler secret put`.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const bin = (name) => path.join(root, "node_modules", ".bin", name);
const run = (cmd, args) => execFileSync(cmd, args, { cwd: root, stdio: "inherit" });
const fail = (message) => {
  console.error(`\nNot deploying: ${message}\n`);
  process.exit(1);
};

// --config <file>: another wrangler config (wrangler.test.jsonc, the test deployment), with its
// own database and its own public settings (.env.production.test, swapped in while building).
const configAt = process.argv.indexOf("--config");
const config = configAt > 0 ? process.argv[configAt + 1] : null;
if (config && !fs.existsSync(path.join(root, config))) fail(`${config} does not exist.`);
const database = config
  ? /"database_name"\s*:\s*"([^"]+)"/.exec(fs.readFileSync(path.join(root, config), "utf8"))?.[1]
  : "invite-loop";
if (!database) fail(`${config} names no D1 database.`);
const publicSettings = config ? ".env.production.test" : ".env.production";
if (!fs.existsSync(path.join(root, publicSettings))) fail(`${publicSettings} does not exist.`);

for (const name of [".env", ".env.local", ".env.production.local"]) {
  if (fs.existsSync(path.join(root, name))) fail(`${name} exists and would be built into the live site. Move its values to .dev.vars / .env.development.local.`);
}
const production = fs.readFileSync(path.join(root, publicSettings), "utf8");
const keys = [...production.matchAll(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=/gm)].map((m) => m[1]);
const notPublic = keys.filter((k) => !k.startsWith("NEXT_PUBLIC_"));
if (notPublic.length) fail(`${publicSettings} may only hold NEXT_PUBLIC_* values (found ${notPublic.join(", ")}).`);

// OpenNext also bundles the development and test settings (for NEXTJS_ENV=development), so the
// files npm run dev uses are set aside while building and put back afterwards.
const aside = [".env.development", ".env.development.local", ".env.test", ".env.test.local"].filter((name) => fs.existsSync(path.join(root, name)));
for (const name of aside) fs.renameSync(path.join(root, name), path.join(root, `${name}.deploying`));
// The test deployment builds with its own public settings in place of .env.production.
if (config) {
  fs.renameSync(path.join(root, ".env.production"), path.join(root, ".env.production.deploying"));
  fs.copyFileSync(path.join(root, publicSettings), path.join(root, ".env.production"));
}
try {
  run(bin("opennextjs-cloudflare"), ["build", ...(config ? ["--config", config] : [])]);
} finally {
  for (const name of aside) fs.renameSync(path.join(root, `${name}.deploying`), path.join(root, name));
  if (config) fs.renameSync(path.join(root, ".env.production.deploying"), path.join(root, ".env.production"));
}

// The settings the build baked in: never the test sign-in, never a secret.
const baked = path.join(root, ".open-next", "cloudflare", "next-env.mjs");
if (!fs.existsSync(baked) || /E2E_LOGIN|SECRET|GOOGLE_CLIENT|ADMIN_EMAILS|localhost/.test(fs.readFileSync(baked, "utf8"))) {
  fail(`${path.relative(root, baked)} contains a local setting.`);
}

run(bin("wrangler"), ["d1", "migrations", "apply", database, "--remote", ...(config ? ["--config", config] : [])]);
run(bin("opennextjs-cloudflare"), ["deploy", ...(config ? ["--config", config] : [])]);
