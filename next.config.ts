import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // A self-contained server build for the VPS image.
  output: "standalone",
  // npm run dev builds into .next-dev, so a production build (into .next) can never
  // overwrite the files a running dev server is serving.
  distDir: process.env.NEXT_DIST_DIR || ".next",
};

export default nextConfig;
