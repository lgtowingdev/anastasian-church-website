/** Drop markup markers. Scripture words are otherwise unchanged. */
export function plain(input: string): string {
  return input
    .replace(/\{\{SIGN\}\}/g, " ")
    .replace(/\*\*/g, "")
    .replace(/\*/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Meta and share cards only. The page shows the full text. */
export function excerpt(input: string, max = 160): string {
  const text = plain(input);
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const space = cut.lastIndexOf(" ");
  const base = (space > 60 ? cut.slice(0, space) : cut).trimEnd();
  return `${base}…`;
}

export function formatPublished(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    dateStyle: "long",
  }).format(date);
}

export function slugify(input: string): string {
  const slug = input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return slug || "term";
}
