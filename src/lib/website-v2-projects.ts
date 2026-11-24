// Approved demo covers are paired to the corresponding fixture by slug.
const illustratedProjects = new Set([
  "qamar-mark",
  "lantern-brand-system",
  "anise-wrap-2",
  "manara-sans-2",
  "basalt-sequence",
  "lowtide-spot",
  "muntada-portal",
  "folio-sheets",
  "masar-display",
  "ruqah-study",
  "sahl-mono",
  "salt-flats",
  "amber-still-life",
  "glass-and-grain",
  "meridian-systems",
  "kite-mark-2025",
  "solace-logo",
  "harf-typeface",
  "wahat-calligraphy",
  "qamar-identity",
  "harbor-group-identity",
]);

export function designProjectCover(slug: string) {
  return illustratedProjects.has(slug) ? `/media/v2/project-${slug}.webp` : null;
}
