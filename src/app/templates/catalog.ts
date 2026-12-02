import { OPENING_CHOICES, openingOf } from "@/lib/opening-catalog";
import { FAITHS, STYLES, TEMPLATES, faithOf, styleOf, type Template } from "@/lib/templates";

export const OCCASIONS = [
  ["all", "All occasions"],
  ["wedding", "Weddings"],
  ["birthday", "Birthdays"],
  ["corporate", "Corporate"],
  ["celebration", "Other celebrations"],
] as const;

type Occasion = (typeof OCCASIONS)[number][0];

// Which catalog tab each template group sits under. Engagements count as weddings.
const OCCASION_OF_GROUP: Record<Template["group"], Occasion> = {
  wedding: "wedding",
  engagement: "wedding",
  birthday: "birthday",
  corporate: "corporate",
  housewarming: "celebration",
  celebration: "celebration",
};

// Older links used one tab per group.
const LEGACY_OCCASIONS: Record<string, Occasion> = { telugu: "wedding", engagement: "wedding", housewarming: "celebration" };

// The built-in designs in gallery order (Telugu designs first). The live gallery, with the
// admin's switches and designs, comes from the server (src/server/catalog.ts).
export const PUBLIC_TEMPLATES = [...TEMPLATES].sort((left, right) => Number(right.tradition === "hindu-telugu") - Number(left.tradition === "hindu-telugu"));

export const CATALOG_STYLES = STYLES.filter(style => PUBLIC_TEMPLATES.some(template => styleOf(template) === style));

export type CatalogParams = Record<string, string | string[] | undefined>;

export const CATALOG_OPENINGS = OPENING_CHOICES.filter(([key]) => PUBLIC_TEMPLATES.some(template => openingOf(template) === key));

const traditions = ["all", ...FAITHS];
const styles = ["all", ...CATALOG_STYLES];

export function catalogFilters(params: CatalogParams) {
  const occasion = typeof params.type === "string" ? LEGACY_OCCASIONS[params.type] ?? params.type : undefined;
  const type = OCCASIONS.find(([value]) => value === occasion)?.[0] ?? "all";
  const faith = traditions.find(value => value === params.faith) ?? "all";
  const style = styles.find(value => value === params.style) ?? "all";
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const opening = CATALOG_OPENINGS.find(([key]) => key === params.opening)?.[0] ?? "all";
  return { type, faith, style, q, opening };
}

type Filters = ReturnType<typeof catalogFilters>;

export function catalogQuery({ type, faith, style, q, opening }: Filters) {
  const query = new URLSearchParams();
  if (type !== "all") query.set("type", type);
  if (faith !== "all") query.set("faith", faith);
  if (style !== "all") query.set("style", style);
  if (opening !== "all") query.set("opening", opening);
  if (q) query.set("q", q);
  return query.size ? `?${query}` : "";
}

export function matchingTemplates({ type, faith, style, q, opening }: Filters, catalog: Template[] = PUBLIC_TEMPLATES) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  return catalog.filter(template => {
    const occasion = OCCASION_OF_GROUP[template.group];
    if (type !== "all" && occasion !== type) return false;
    const tradition = faithOf(template);
    if (faith !== "all" && tradition !== faith) return false;
    if (opening !== "all" && openingOf(template) !== opening) return false;
    const design = styleOf(template);
    if (style !== "all" && design !== style) return false;
    const occasionLabel = OCCASIONS.find(([value]) => value === occasion)?.[1];
    const scope = [template.name, template.caption, template.blurb, template.key, template.group, template.state, occasionLabel, tradition, design].join(" ").toLowerCase();
    return words.every(word => scope.includes(word));
  });
}
