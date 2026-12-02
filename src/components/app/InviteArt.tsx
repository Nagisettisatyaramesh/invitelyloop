import { TemplateThumb } from "@/components/landing/TemplateThumb";
import type { Template } from "@/lib/templates";
import type { InviteConfig } from "@/lib/types";

// A card picture of the host's own invitation: its design as the gallery shows it, with the
// host's names written on it (never the design's sample names).
export function InviteArt({ template, config }: { template: Template; config: InviteConfig }) {
  const own: Template = {
    ...template,
    sample: { ...template.sample, name1: config.hosts.name1 || "Your names", name2: config.hosts.name1 ? config.hosts.name2 : "", subline: config.hosts.subline },
  };
  return <TemplateThumb t={own} sizes="(max-width: 700px) 100vw, 300px" />;
}
