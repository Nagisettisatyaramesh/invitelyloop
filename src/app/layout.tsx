import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { AgentationToolbar } from "@/components/dev/AgentationToolbar";
import { BRAND } from "@/lib/brand";


// Absolute links for every page's link previews (the production address on Vercel).
const deploymentUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || (deploymentUrl ? `https://${deploymentUrl}` : "http://localhost:3000")),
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
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&family=Jost:wght@300;400;500&display=swap" />
      </head>
      <body>
        {children}
        {/* Vercel Analytics only exists on Vercel; elsewhere its script is a 404 on every page. */}
        {process.env.VERCEL && <Analytics />}
        {process.env.NODE_ENV === "development" && <AgentationToolbar />}
      </body>
    </html>
  );
}
