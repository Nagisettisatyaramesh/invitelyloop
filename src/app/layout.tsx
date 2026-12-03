import type { Metadata, Viewport } from "next";
import "./google-fonts.css";
import "./globals.css";
import { AgentationToolbar } from "@/components/dev/AgentationToolbar";
import { BRAND, SITE_URL } from "@/lib/brand";

export const metadata: Metadata = {
  // Absolute links for every page's link previews.
  metadataBase: new URL(SITE_URL),
  title: { default: BRAND, template: `%s · ${BRAND}` },
  description: "Invitations people open with the sound on.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: BRAND },
};

export const viewport: Viewport = {
  themeColor: "#1f1a17",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        {process.env.NODE_ENV === "development" && <AgentationToolbar />}
      </body>
    </html>
  );
}
