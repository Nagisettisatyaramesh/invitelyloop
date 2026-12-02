#!/usr/bin/env node
// Runs Invite Loop for development, or a production preview, without ever starting a second
// copy. Several dev servers at once filled this laptop's memory and swap and froze it, so:
//
//   npm run dev       Next.js with Turbopack (compiles pages about twice as fast as webpack here)
//   npm run preview   the Cloudflare build in the Cloudflare runtime, same port (for end-to-end tests)
//
// Both first bring the local D1 database up to date. The port is 3000, or
// WEB_PORT.
//
// Each command first checks its port. If something already listens there it names that
// process and stops, instead of piling up another server.
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const WEB_PORT = Number(process.env.WEB_PORT) || 3000;
// Caps Node's JavaScript heap. It does not limit Turbopack's own (native) memory, which
// peaked at about 1.3 GB in a full crawl, the same as webpack; one copy is fine, several are not.
const NODE_OPTIONS = [process.env.NODE_OPTIONS, "--max-old-space-size=1536"].filter(Boolean).join(" ");

const mode = process.argv[2] ?? "all";
const children = [];

function portFree(port) {
  return new Promise((resolve) => {
    const s = net.createServer();
    s.once("error", () => resolve(false));
    s.once("listening", () => s.close(() => resolve(true)));
    s.listen(port);
  });
}

// "next-server (pid 1234)" for whatever holds the port, when the system will say.
function holder(port) {
  try {
    const out = execFileSync("ss", ["-ltnpH", `sport = :${port}`], { encoding: "utf8" });
    const m = out.match(/users:\(\("([^"]+)",pid=(\d+)/);
    return m ? `${m[1].replace(/ \(.*$/, "")} (pid ${m[2]})` : "another program";
  } catch {
    return "another program";
  }
}

async function claim(port, what) {
  if (await portFree(port)) return;
  console.error(`\nPort ${port} (${what}) is already in use by ${holder(port)}.`);
  console.error(`Invite Loop is probably already running. Use that one, or stop it first, then run this again.\n`);
  process.exit(1);
}

function run(cmd, args, opts = {}) {
  const child = spawn(cmd, args, { stdio: "inherit", cwd: root, ...opts });
  children.push(child);
  child.on("exit", (code, signal) => {
    // When one part stops, stop the rest, so nothing is left running in the background.
    if (!stopping) {
      console.error(`\n${path.basename(cmd)} stopped (${signal ?? `exit ${code}`}). Stopping the rest.`);
      stop(code ?? 1);
    }
  });
  return child;
}

let stopping = false;
function stop(code = 0) {
  stopping = true;
  for (const c of children) if (c.exitCode === null) c.kill("SIGTERM");
  setTimeout(() => process.exit(code), 1500).unref();
}
process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));

const next = path.join(root, "node_modules", ".bin", "next");

// A production build and server next to a running dev server more than double the memory
// use, so preview refuses while any Next server from this repository is running, on any port.
// (Dev builds into .next-dev, so a build elsewhere cannot break a running dev server.)
function runningNextServers() {
  const found = [];
  for (const pid of fs.readdirSync("/proc").filter((d) => /^\d+$/.test(d))) {
    try {
      const cmd = fs.readFileSync(`/proc/${pid}/cmdline`, "utf8");
      if (/next-server|next (dev|start)/.test(cmd) && fs.readlinkSync(`/proc/${pid}/cwd`) === root) found.push(pid);
    } catch {
      // The process ended, or belongs to someone else.
    }
  }
  return found;
}
if (mode === "preview" && process.platform === "linux") {
  const pids = runningNextServers();
  if (pids.length) {
    console.error(`\nA Next.js server from this project is already running (pid ${pids.join(", ")}). Stop it before building a preview.\n`);
    process.exit(1);
  }
}

if (!["all", "web", "preview"].includes(mode)) {
  console.error(`Unknown mode "${mode}". Use dev or preview.`);
  process.exit(1);
}
await claim(WEB_PORT, "web app");
// The local D1 database (wrangler's emulation, in .wrangler/state) brought up to date.
const wrangler = path.join(root, "node_modules", ".bin", "wrangler");
execFileSync(wrangler, ["d1", "migrations", "apply", "invite-loop", "--local"], { cwd: root, stdio: "inherit", env: { ...process.env, CI: "1" } });

if (mode === "all" || mode === "web") {
  run(next, ["dev", "--turbopack", "-p", String(WEB_PORT)], { env: { ...process.env, NODE_OPTIONS, NEXT_DIST_DIR: ".next-dev" } });
}
if (mode === "preview") {
  // The real Cloudflare runtime (workerd), built as it is deployed.
  const opennext = path.join(root, "node_modules", ".bin", "opennextjs-cloudflare");
  execFileSync(opennext, ["build"], { cwd: root, stdio: "inherit", env: { ...process.env, NODE_OPTIONS } });
  run(opennext, ["preview", "--port", String(WEB_PORT)]);
}
