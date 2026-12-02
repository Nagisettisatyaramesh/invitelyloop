"use client";
import { FEATURES } from "@/lib/features";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Invite, InviteConfig, ScheduleItem } from "@/lib/types";
import { EVENT_TYPES } from "@/lib/types";
import { normalizeConfig } from "@/lib/invite-config";
import { traditionsFor } from "@/lib/traditions";
import { inviteUrl } from "@/lib/format";
import { saveConfig, setPublished, updateSlug } from "@/app/dashboard/actions";
import { listLibrary, uploadFile, type LibraryTrack } from "./upload";
import type { EditorCtx } from "./shared";
import BasicsTab from "./tabs/BasicsTab";

type Tab = "basics" | "schedule" | "venue" | "design" | "photos" | "music" | "rsvp" | "extras" | "wording";
const TABS: { key: Tab; label: string }[] = [
  { key: "basics", label: "Basics" },
  { key: "schedule", label: "Schedule" },
  { key: "venue", label: "Venue" },
  { key: "design", label: "Design" },
  { key: "photos", label: "Photos" },
  { key: "music", label: "Music" },
  ...(FEATURES.replies ? [{ key: "rsvp" as const, label: "RSVP" }] : []),
  { key: "extras", label: "Extras" },
  { key: "wording", label: "Wording" },
];

// Which editor tab holds each piece of text the preview marks with data-edit.
const EDIT_TABS: Record<string, Tab> = { names: "basics", subline: "basics", eyebrow: "basics", headline: "basics", crest: "design" };

// The first tab ships with the page; the others (with their artwork, ornaments, icon and
// translation tables) load the first time they are opened.
const loadingTab = () => <p className="text-sm" style={{ color: "var(--ink-2)" }}>Loading</p>;
const TAB_COMPONENTS: Record<Tab, React.ComponentType<EditorCtx>> = {
  basics: BasicsTab,
  schedule: dynamic(() => import("./tabs/ScheduleTab"), { loading: loadingTab }),
  venue: dynamic(() => import("./tabs/VenueTab"), { loading: loadingTab }),
  design: dynamic(() => import("./tabs/DesignTab"), { loading: loadingTab }),
  photos: dynamic(() => import("./tabs/PhotosTab"), { loading: loadingTab }),
  music: dynamic(() => import("./tabs/MusicTab"), { loading: loadingTab }),
  rsvp: dynamic(() => import("./tabs/RsvpTab"), { loading: loadingTab }),
  extras: dynamic(() => import("./tabs/ExtrasTab"), { loading: loadingTab }),
  wording: dynamic(() => import("./tabs/WordingTab"), { loading: loadingTab }),
};

export function Editor({ invite }: { invite: Invite }) {
  const [config, setConfig] = useState<InviteConfig>(() => normalizeConfig(invite.config, invite.event_type));
  const [tab, setTab] = useState<Tab>("basics");
  const [device, setDevice] = useState<"phone" | "desktop">("phone");
  const [status, setStatus] = useState<"saved" | "dirty" | "saving" | "error">("saved");
  const [published, setPub] = useState(invite.published);
  const [slug, setSlug] = useState(invite.slug);
  const [slugDraft, setSlugDraft] = useState(invite.slug);
  const [slugMsg, setSlugMsg] = useState("");
  const [busy, setBusy] = useState("");
  const [library, setLibrary] = useState<LibraryTrack[] | null>(null);
  const [ytInput, setYtInput] = useState(config.music.youtubeId);
  const frame = useRef<HTMLIFrameElement>(null);
  const ready = useRef(false);
  const saveTimer = useRef<number | null>(null);
  const dirtyRef = useRef(false);
  const url = inviteUrl(slug);
  const two = EVENT_TYPES[config.event.type].twoNames;

  // ---- live preview ----
  const post = useCallback(
    (c: InviteConfig) => {
      frame.current?.contentWindow?.postMessage({ type: "invite-config", config: c, slug }, window.location.origin);
    },
    [slug],
  );
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      if (e.data?.type === "preview-ready") {
        ready.current = true;
        post(config);
      }
      // Tap-to-edit: text tapped in the preview opens the field that holds it.
      if (e.data?.type === "edit-field" && typeof e.data.field === "string" && EDIT_TABS[e.data.field]) {
        const field = e.data.field as string;
        setTab(EDIT_TABS[field]);
        window.setTimeout(() => {
          const el = document.querySelector<HTMLInputElement>(`[data-field="${field}"]`);
          el?.scrollIntoView({ block: "center", behavior: "smooth" });
          el?.focus({ preventScroll: true });
          el?.select?.();
        }, 60);
      }
    };
    window.addEventListener("message", onMsg);
    // The preview can load before this page does and announce itself to nobody, so send the
    // draft now as well. Whichever arrives second is harmless.
    post(config);
    return () => window.removeEventListener("message", onMsg);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    post(config);
  }, [config, post]);

  // ---- autosave ----
  const patch = useCallback((fn: (c: InviteConfig) => InviteConfig) => {
    setConfig((c) => fn(structuredClone(c)));
    dirtyRef.current = true;
    setStatus("dirty");
  }, []);
  useEffect(() => {
    if (!dirtyRef.current) return;
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(async () => {
      dirtyRef.current = false;
      setStatus("saving");
      const r = await saveConfig(invite.id, config);
      setStatus(r?.error ? "error" : dirtyRef.current ? "dirty" : "saved");
    }, 1200);
    return () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
    };
  }, [config, invite.id]);

  async function saveNow() {
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    dirtyRef.current = false;
    setStatus("saving");
    const r = await saveConfig(invite.id, config);
    setStatus(r?.error ? "error" : "saved");
  }

  // What must be filled in before the invitation can go live.
  const checklist: [string, boolean][] = [
    ["Add the name or names", config.hosts.name1.trim().length > 0],
    ["Add at least one ceremony with a start time", config.schedule.some((e) => !!e.start)],
    ["Add the venue", Boolean(config.venue.name.trim() || config.venue.line1.trim() || config.venue.mapsUrl.trim()) || config.schedule.some((e) => e.place.trim().length > 0)],
  ];
  const missing = checklist.filter(([, ok]) => !ok);

  async function togglePublish() {
    if (!published && missing.length) return;
    setBusy("publish");
    await saveNow();
    const r = await setPublished(invite.id, !published);
    if (!r?.error) setPub(!published);
    setBusy("");
  }

  async function changeSlug() {
    setSlugMsg("");
    const r = await updateSlug(invite.id, slugDraft);
    if (r?.error) setSlugMsg(r.error);
    else if (r?.slug) {
      setSlug(r.slug);
      setSlugDraft(r.slug);
      setSlugMsg("Address updated.");
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setSlugMsg("Link copied.");
    } catch {
      setSlugMsg(url);
    }
  }

  // ---- uploads ----
  async function onPhotos(files: FileList | null) {
    if (!files?.length) return;
    setBusy("photos");
    try {
      const urls: string[] = [];
      for (const f of Array.from(files).slice(0, 60)) urls.push(await uploadFile("photos", invite.id, f));
      patch((c) => ({ ...c, photos: [...c.photos, ...urls.map((u) => ({ url: u }))] }));
    } catch (e) {
      alert(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy("");
    }
  }
  async function onHero(files: FileList | null) {
    if (!files?.[0]) return;
    setBusy("hero");
    try {
      const u = await uploadFile("photos", invite.id, files[0]);
      patch((c) => ({ ...c, heroPhoto: u }));
    } catch (e) {
      alert(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy("");
    }
  }
  async function onArtwork(files: FileList | null) {
    if (!files?.[0]) return;
    setBusy("artwork");
    try {
      const u = await uploadFile("photos", invite.id, files[0]);
      patch((c) => ({ ...c, theme: { ...c.theme, openingArtUrl: u } }));
    } catch (e) {
      alert(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy("");
    }
  }
  async function onCustomBackground(files: FileList | null) {
    if (!files?.[0]) return;
    setBusy("bg-photo");
    try {
      const u = await uploadFile("photos", invite.id, files[0]);
      patch((c) => ({ ...c, theme: { ...c.theme, photo: "custom", photoUrl: u } }));
    } catch (e) {
      alert(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy("");
    }
  }
  async function onMusic(files: FileList | null) {
    if (!files?.[0]) return;
    if (files[0].size > 20 * 1024 * 1024) return alert("Keep the track under 20 MB.");
    setBusy("music");
    try {
      const u = await uploadFile("music", invite.id, files[0]);
      patch((c) => ({ ...c, music: { ...c.music, source: "upload", url: u, credit: c.music.credit || files[0].name.replace(/\.[a-z0-9]+$/i, "") } }));
    } catch (e) {
      alert(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy("");
    }
  }
  useEffect(() => {
    if (tab === "music" && library === null) listLibrary().then(setLibrary).catch(() => setLibrary([]));
  }, [tab, library]);

  const traditions = useMemo(() => traditionsFor(config.event.type), [config.event.type]);
  const tz = config.event.timezone;

  const ActiveTab = TAB_COMPONENTS[tab];

  const setSchedule = (i: number, k: keyof ScheduleItem, v: string) =>
    patch((c) => {
      c.schedule[i] = { ...c.schedule[i], [k]: v };
      return c;
    });

  return (
    <div className="grid min-h-[calc(100vh-57px)] grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(380px,520px)_1fr]">
      {/* ---------- left: controls ---------- */}
      <div className="min-w-0 border-r bg-white" style={{ borderColor: "var(--line)" }}>
        <div className="sticky top-0 z-10 border-b bg-white px-5 py-3" style={{ borderColor: "var(--line)" }}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{[config.hosts.name1, config.hosts.name2].filter(Boolean).join(" & ") || "Untitled"}</p>
              <p className="text-xs" style={{ color: "var(--ink-2)" }}>
                {status === "saved" && "All changes saved"}
                {status === "dirty" && "Unsaved changes"}
                {status === "saving" && "Saving"}
                {status === "error" && "Could not save. Check your connection."}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" className="btn-secondary" onClick={saveNow} disabled={status === "saving"}>
                Save
              </button>
              <button type="button" className="btn-primary" onClick={togglePublish} disabled={busy === "publish" || (!published && missing.length > 0)} title={!published && missing.length ? "Finish the checklist below first" : undefined}>
                {published ? "Unpublish" : "Publish"}
              </button>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs">
            <span className="rounded-full px-2 py-0.5 font-medium" style={{ background: published ? "#e3f3e6" : "var(--paper-2)", color: published ? "#1f6b34" : "var(--ink-2)" }}>
              {published ? "Live" : "Draft"}
            </span>
            <a href={url} target="_blank" rel="noopener" className="min-w-0 truncate py-3 underline-offset-4 hover:underline">
              {url.replace(/^https?:\/\//, "")}
            </a>
            <button type="button" onClick={copyLink} className="min-h-11 px-1 underline-offset-4 hover:underline" style={{ color: "var(--ink-2)" }}>
              Copy
            </button>
          </div>
          {!published && missing.length > 0 && (
            <div className="mt-3 rounded border px-3 py-2 text-sm" style={{ borderColor: "var(--line-2)", background: "var(--surface)" }}>
              <p className="font-medium">Before you can publish:</p>
              <ul className="mt-1 grid gap-0.5">
                {checklist.map(([label, ok]) => (
                  <li key={label} style={{ color: ok ? "var(--ok)" : "var(--ink-2)" }}>
                    {ok ? "✓" : "○"} {label}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <nav className="mt-3 flex flex-wrap gap-1">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className="whitespace-nowrap rounded px-3 py-1.5 text-sm"
                style={{ background: tab === t.key ? "var(--brand)" : "transparent", color: tab === t.key ? "#fff" : "var(--ink)" }}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="grid gap-5 px-5 py-6">
          <ActiveTab
            {...{ config, patch, invite, busy, setBusy, onPhotos, onHero, onArtwork, onCustomBackground, onMusic, library, ytInput, setYtInput, traditions, tz, two, setSchedule, slug, slugDraft, setSlugDraft, slugMsg, changeSlug, url }}
          />
        </div>
      </div>

      {/* ---------- right: live preview ---------- */}
      <div className="flex flex-col" style={{ background: "var(--paper-2)" }}>
        <div className="flex items-center justify-between px-5 py-3 text-sm">
          <span style={{ color: "var(--ink-2)" }}>Live preview. Tap any text to edit it, or the seal to test the music.</span>
          <div className="flex gap-1">
            <button type="button" className="btn-secondary" onClick={() => setDevice("phone")} style={{ borderColor: device === "phone" ? "var(--ink)" : "var(--line)" }}>
              Phone
            </button>
            <button type="button" className="btn-secondary" onClick={() => setDevice("desktop")} style={{ borderColor: device === "desktop" ? "var(--ink)" : "var(--line)" }}>
              Desktop
            </button>
          </div>
        </div>
        <div className="flex flex-1 items-start justify-center px-5 pb-8">
          <iframe
            ref={frame}
            title="Invitation preview"
            src="/preview"
            className="rounded-xl border bg-black shadow-xl"
            style={{
              borderColor: "var(--line)",
              width: device === "phone" ? 390 : "100%",
              height: device === "phone" ? 780 : "calc(100vh - 130px)",
              maxWidth: "100%",
            }}
          />
        </div>
      </div>
    </div>
  );
}
