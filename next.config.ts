import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  devIndicators: false,
  // npm run dev builds into .next-dev, so a production build (into .next) can never
  // overwrite the files a running dev server is serving.
  distDir: process.env.NEXT_DIST_DIR || ".next",
};

// In `next dev`, the Cloudflare bindings (the D1 database, the R2 uploads) come from wrangler's
// local emulation, the same ones `npm run preview` and the live worker use.
// The page worker that `next dev` starts has no "dev" in its command line, so NODE_ENV is
// checked too (it is "production" in every build).
// With DATABASE_URL (libSQL: Vercel, a VPS) there are no Cloudflare bindings to emulate.
if (!process.env.DATABASE_URL && (process.argv.includes("dev") || process.env.NODE_ENV === "development")) initOpenNextCloudflareForDev();

export default nextConfig;
