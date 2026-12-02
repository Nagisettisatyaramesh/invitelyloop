import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// The app icon: the Invite Loop loop (the same file as the header's wordmark) on the cream paper.
// Rendered once at build time. The file is read here, not when the module loads: Next loads
// this module for every page's metadata, and the live worker has no project files to read.
export function invitationMark(size: { width: number; height: number }) {
  const loop = `data:image/svg+xml;base64,${readFileSync(join(process.cwd(), "public/brand/invite-loop-infinity.svg")).toString("base64")}`;
  const width = Math.round(size.width * 0.74);
  return new ImageResponse(
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", background: "#fbf7ef" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={loop} width={width} height={Math.round((width * 28) / 44)} alt="" />
    </div>,
    size,
  );
}
