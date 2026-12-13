const BACK_MATTER = /^# (?:SCHOLARLY COMMENTARY|BIBLIOGRAPHY|Editorial\b)/m;

/** Drop notes that are not part of the published book. Safe if those parts are already gone. */
export function sanitizeScripture(markdown: string): string {
  let text = markdown.replace(/\r\n/g, "\n");
  text = text.replace(/<!--[\s\S]*?-->/g, "");
  text = text
    .split("\n")
    .filter((line) => !/\{\.tp-ed\b/.test(line))
    .join("\n");
  const cut = text.search(BACK_MATTER);
  if (cut >= 0) text = text.slice(0, cut);
  text = text.replace(/\n{3,}/g, "\n\n").trimEnd();
  return `${text}\n`;
}
