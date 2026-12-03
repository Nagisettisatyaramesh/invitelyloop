"use client";

import { useState, type FormEvent, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import { CustomizeLink, customizeItem } from "@/components/landing/CustomizeLink";
import shared from "../landing.module.css";
import { catalogFilters, catalogQuery, matchingTemplates, OCCASIONS, CATALOG_STYLES, CATALOG_OPENINGS } from "./catalog";
import styles from "./templates.module.css";
import { QuickPreview } from "@/components/landing/QuickPreview";
import { TEMPLATES, type Template } from "@/lib/templates";

const BUILT_IN = new Map(TEMPLATES.map(template => [template.key, template]));

function pushFilter(href: string) {
  if (href !== window.location.pathname + window.location.search) {
    window.history.pushState(null, "", href);
  }
}

function followFilter(event: MouseEvent<HTMLAnchorElement>) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  pushFilter(event.currentTarget.pathname + event.currentTarget.search);
}

// `artwork`: every design in the gallery, in order (from the server, with the admin's switches).
// A built-in design comes as its key alone (its data is already in this code); only designs
// made in the admin travel with their data. That keeps each gallery page much lighter.
export function CatalogGallery({ artwork }: { artwork: { design: string | Template; thumbnail: ReactNode }[] }) {
  const allTemplates = artwork.map(({ design }) => typeof design === "string" ? BUILT_IN.get(design)! : design);
  const [preview, setPreview] = useState<Template | null>(null);
  const searchParams = useSearchParams();
  const filters = catalogFilters(Object.fromEntries(searchParams));
  const query = catalogQuery(filters);
  const visible = new Set(matchingTemplates(filters, allTemplates).map(template => template.key));
  const thumbnails = new Map(artwork.map(({ thumbnail }, i) => [allTemplates[i].key, thumbnail]));

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const next = catalogFilters({ ...filters, opening: String(values.get("opening") ?? ""), q: String(values.get("q") ?? ""), style: String(values.get("style") ?? "") });
    pushFilter(`/templates${catalogQuery(next)}`);
  }

  return (
    <>
      <nav className={styles.occasions} aria-label="Occasion">
        {OCCASIONS.map(([type, label]) => (
          <a key={type} href={`/templates${catalogQuery({ ...filters, type, opening: filters.opening === "surprise" ? "all" : filters.opening })}`}
            onClick={followFilter} aria-current={filters.type === type && filters.opening !== "surprise" ? "page" : undefined}>{label}</a>
        ))}
        <a href={`/templates${catalogQuery({ ...filters, type: "all", opening: "surprise", q: "", style: "all", faith: "all" })}`}
          onClick={followFilter} aria-current={filters.opening === "surprise" ? "page" : undefined}>Surprise cards</a>
      </nav>

      <div className={styles.catalogTools}>
        <p role="status">{visible.size} {visible.size === 1 ? "design" : "designs"}{filters.q && <> matching “{filters.q}”</>}</p>
        <Link href="/templates" onClick={followFilter} hidden={!query}>Clear filters</Link>
        <details className={styles.filterDisclosure} open={Boolean(filters.q || filters.style !== "all" || filters.opening !== "all")}>
          <summary><SlidersHorizontal size={15} aria-hidden="true" /> Filters</summary>
          <form action="/templates" method="get" onSubmit={applyFilters} className={styles.filters} aria-label="Filter invitation templates">
            {filters.type !== "all" && <input type="hidden" name="type" value={filters.type} />}
            {filters.faith !== "all" && <input type="hidden" name="faith" value={filters.faith} />}
            <label className={styles.search}>
              <span className="sr-only">Search templates</span>
              <Search size={18} aria-hidden="true" />
              <input type="search" name="q" placeholder="Search designs" maxLength={100} defaultValue={filters.q} key={filters.q} />
            </label>
            <label className={styles.select}>
              <span className="sr-only">Design style</span>
              <select name="style" defaultValue={filters.style} key={filters.style}>
                <option value="all">Any style</option>
                {CATALOG_STYLES.map(style => <option key={style}>{style}</option>)}
              </select>
            </label>
            <label className={styles.select}>
              <span className="sr-only">Opening style</span>
              <select name="opening" defaultValue={filters.opening} key={filters.opening}>
                <option value="all">Any opening</option>
                {CATALOG_OPENINGS.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </select>
            </label>
            <button type="submit" className={shared.primary}>Apply filters</button>
          </form>
        </details>
      </div>

      <div className={styles.catalogResults}>
        <ul className={styles.grid} hidden={!visible.size}>
          {allTemplates.map(template => (
            <li key={template.key} hidden={!visible.has(template.key)} className={customizeItem}>
              <Link prefetch={false} href={`/templates/${template.key}${query}`} className={styles.card}
                aria-haspopup="dialog"
                onClick={event => {
                  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  event.preventDefault();
                  setPreview(template);
                }} aria-label={`Preview ${template.name}, ${template.caption}`}>
                <div className={styles.art} data-template={template.key}>{thumbnails.get(template.key)}</div>
                <div className={styles.cardBody}>
                  <div>
                    <h2>{template.name}</h2>
                    <p>{template.caption.replace(/ · (?:English|Illustrated envelope)$/, "")}</p>
                  </div>
                  <span className={styles.cardArrow} aria-hidden="true"><span className={styles.arrowIcon} /></span>
                </div>
              </Link>
              <CustomizeLink templateKey={template.key} name={template.name} />
            </li>
          ))}
        </ul>
        {!visible.size && (
          <div className={styles.empty}>
            <h2>No matching templates</h2>
            <p>Try a shorter search or choose a different occasion or style.</p>
            <Link href="/templates" onClick={followFilter} className={shared.secondary}>Browse all templates</Link>
          </div>
        )}
      </div>
      {preview && <QuickPreview key={preview.key} template={preview} query={query} poster={thumbnails.get(preview.key)} close={() => setPreview(null)} />}
    </>
  );
}
