import type { Project } from "./github";

/** Every project is printed in one ink. The colours for each live in globals.css under [data-ink]. */
export const INKS = ["marigold", "teal", "cobalt", "plum", "vermilion", "leaf"] as const;
export type Ink = (typeof INKS)[number];

const ASSIGNED: Record<string, Ink> = {
  "license-plate-detection": "marigold", // the yellow of commercial plates
  "atm-interface-simulator": "teal",
  "secure-analytics-pro": "cobalt",
  academiasync: "plum",
  "issue-logger": "vermilion",
  "easystore-ui": "leaf",
};

/** A small, stable hash: the same slug always gives the same ink and the same engraving. */
export function seedOf(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

export const inkOf = (slug: string): Ink => ASSIGNED[slug] ?? INKS[seedOf(slug) % INKS.length];

/** "PlateSight: License Plate Recognition" → "PlateSight" */
export const shortName = (name: string) => name.split(":")[0].trim();

/** The figure shown with a project: its first measured result, else the year it was last worked on. */
export function denomination(p: Project) {
  const [first] = p.metrics;
  if (first) return { value: first.value, label: first.label };
  return { value: String(p.languages.length || 1), label: p.languages.length === 1 ? "language" : "languages in the codebase" };
}

/** These two back up the headline (software where mistakes are expensive), so the site opens with them. */
const LEAD = ["atm-interface-simulator", "secure-analytics-pro"];

/** The order on the site. The CVs keep `inOrder`, since each leads with its own role. */
export function onShow(projects: Project[]) {
  const rank = (p: Project) => (LEAD.includes(p.slug) ? LEAD.indexOf(p.slug) : LEAD.length);
  return inOrder(projects).sort((a, b) => rank(a) - rank(b));
}

/** Featured first, then the ones whose result is worth a headline, then the most recently updated. */
export function inOrder(projects: Project[]) {
  const headline = (p: Project) => Number(p.metrics.some((m) => m.headline));
  return [...projects].sort(
    (a, b) =>
      Number(b.featured) - Number(a.featured) || headline(b) - headline(a) || (b.pushedAt ?? "").localeCompare(a.pushedAt ?? ""),
  );
}
