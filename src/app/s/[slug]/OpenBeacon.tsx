"use client";
import { useEffect } from "react";

// Counts one guest opening the invitation (a number per day, nothing about the guest). Sent
// from the browser, so link previews, prefetches and crawlers are not counted.
export function OpenBeacon({ slug }: { slug: string }) {
  useEffect(() => {
    const key = `invitely:opened:${slug}`;
    try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, "1"); } catch { /* count anyway */ }
    navigator.sendBeacon?.("/api/opened", new Blob([JSON.stringify({ slug })], { type: "application/json" }));
  }, [slug]);
  return null;
}
