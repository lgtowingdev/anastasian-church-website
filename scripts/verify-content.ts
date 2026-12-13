import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseScripture } from "../lib/parse-scripture";
import { sanitizeScripture } from "../lib/sanitize-scripture";
import { buildSearchDocs } from "../lib/search-docs";
import { findByReference } from "../lib/references";
import { isPublicAt } from "../lib/videos";
import type { Video } from "../lib/types";

const root = process.cwd();
const failures: string[] = [];

function check(cond: unknown, message: string) {
  if (!cond) failures.push(message);
}

const onDisk = readFileSync(join(root, "content/book-of-anastasis.md"), "utf8");
const markdown = sanitizeScripture(onDisk);
const corpus = parseScripture(onDisk);
const corpusFromClean = parseScripture(markdown);
const corpusWithBackMatter = parseScripture(
  `${onDisk}\n# SCHOLARLY COMMENTARY\n\nHidden.\n\n# BIBLIOGRAPHY\n\nHidden.\n\n# Editorial and Theological Notes\n\nHidden.\n`,
);
const verses = corpus.books.flatMap((book) =>
  book.chapters.flatMap((chapter) => chapter.verses.map((verse) => ({ book, chapter, verse }))),
);

const marker = /^\*\*((?:\d+:\d+[a-z]*)|(?:[PE]:\d+[a-z]*))\*\*(?:[ \t]+(.*))?$/gm;
const markers = [...markdown.matchAll(marker)];
check(markers.length === 2152, `source markers ${markers.length} !== 2152`);
check(verses.length === markers.length, `parsed ${verses.length} !== source ${markers.length}`);

for (let i = 0; i < Math.min(markers.length, verses.length); i += 1) {
  const expectedFirst = (markers[i][2] ?? "").replace(/\{[^}]*\}/g, "").trim();
  const actualFirst = verses[i].verse.text.split("\n")[0].trim();
  if (expectedFirst !== actualFirst) {
    failures.push(`Verse ${i} ${verses[i].verse.id} first line mismatch`);
    break;
  }
}

const flatIds = verses.map((item) => `${item.book.roman} ${item.chapter.slug} ${item.verse.id}`);
check(flatIds.filter((id) => id.endsWith(" 3:1") && id.startsWith("CT")).length === 0, "CT 3:1 should be absent");
check(verses.some((item) => item.book.slug === "closing" && item.verse.id === "3:2"), "CT 3:2 missing");
check(verses.some((item) => item.book.slug === "8" && item.chapter.slug === "3" && item.verse.id === "3:25a"), "VIII 3:25a missing");

const agency = corpus.books.find((book) => book.slug === "3")?.chapters.find((chapter) => chapter.slug === "6");
const agencyIds = agency?.verses.map((verse) => verse.id) ?? [];
const expectedOrder = ["6:20", "6:20a", "6:20b", "6:20ba", "6:20c", "6:20f", "6:20fa", "6:20fb", "6:20fba", "6:20fc", "6:20o"];
let cursor = -1;
for (const id of expectedOrder) {
  const index = agencyIds.indexOf(id);
  if (index <= cursor) failures.push(`Agency order broken at ${id}`);
  cursor = index;
}

const book4 = corpus.books.find((book) => book.slug === "4");
const steps = book4?.chapters.filter((chapter) => chapter.kind === "step") ?? [];
check(steps.length === 33, `steps ${steps.length}`);
const sourceSteps = [...markdown.matchAll(/^## Step (\d+): (.+)$/gm)].map((match) => `Step ${match[1]}: ${match[2]}`);
check(
  steps.map((step) => step.heading).join("\n") === sourceSteps.join("\n"),
  "33 step headings differ from the source",
);

const book3 = corpus.books.find((book) => book.slug === "3");
const restorationHeadings = [2, 3, 4, 5, 6, 7, 8].map(
  (n) => book3?.chapters.find((chapter) => chapter.slug === String(n))?.heading,
);
const restorationNames = ["Perception", "Continuity", "Word", "Orientation", "Agency", "Gnosis", "Passage"];
restorationNames.forEach((name, index) => {
  check(restorationHeadings[index]?.includes(name), `Restoration ${index + 1} should name ${name}`);
});

check(corpus.glossary.entries.length === 53, `glossary ${corpus.glossary.entries.length}`);
check(corpus.appendix.items.length === 9, `appendix ${corpus.appendix.items.length}`);
check(
  verses.some((item) => item.book.slug === "1" && item.verse.id === "10:9" && item.verse.showSign),
  "Sign missing beside I 10:9",
);
check(verses.find((item) => item.book.slug === "8" && item.verse.id === "5:119")?.verse.text.includes("Will you use this life as your field of Restoration?"), "5:119 continuation missing");
check(verses.some((item) => item.verse.text.includes("[truly]")), "Bracketed words in V 10:9 were stripped");

check(JSON.stringify(corpus) === JSON.stringify(corpusFromClean), "sanitized and raw parses differ");
check(JSON.stringify(corpus) === JSON.stringify(corpusWithBackMatter), "back matter changed the parse");
const sample = "Line\n<!-- note -->\n[Mark]{.tp-ed}\nKept\n\n# SCHOLARLY COMMENTARY\n\nHidden\n# BIBLIOGRAPHY\n\nHidden\n# Editorial notes\n\nHidden\n";
const stripped = sanitizeScripture(sample);
check(stripped.includes("Kept") && stripped.includes("Line"), "sanitize dropped book text");
check(!stripped.includes("<!--") && !stripped.includes("tp-ed"), "sanitize left a marker");
check(!/SCHOLARLY|BIBLIOGRAPHY|Editorial/.test(stripped), "sanitize left back matter");
check(!onDisk.includes("<!--") && !onDisk.includes("{.tp-ed}"), "stored scripture still has private markup");

check(isPublicAt("2026-11-21T06:00:00-06:00", Date.parse("2026-12-08T00:00:00Z")), "past video should be public");
check(!isPublicAt("2026-12-20T06:00:00-06:00", Date.parse("2026-12-08T00:00:00Z")), "future video should stay private");

const docs = buildSearchDocs(corpus, [] as Video[]);
const hit = (q: string) => findByReference(docs, q);
check(hit("VIII 3:25a")?.length === 1, "VIII 3:25a");
check(hit("3:25a")?.some((doc) => doc.bookSlug === "8"), "bare 3:25a");
check(hit("I 3:7")?.[0]?.verseId === "3:7" && hit("I 3:7")?.[0]?.bookSlug === "1", "I 3:7");
check(hit("IV P:8")?.[0]?.verseId === "P:8", "IV P:8");
check(hit("IV 1:10a")?.[0]?.verseId === "1:10a", "IV 1:10a");
check(hit("CT 3:2")?.[0]?.bookSlug === "closing", "CT 3:2");
check((hit("CT 3:1") ?? []).length === 0, "CT 3:1 should not resolve");
check(hit("6:20fba")?.some((doc) => doc.bookSlug === "3"), "6:20fba");
check(hit("step 33")?.[0]?.chapterSlug === "33", "step 33");
check(hit("love your neighbor") === null, "prose should not parse as a reference");
check(hit("Book IV, chapter 12")?.[0]?.chapterSlug === "12", "book chapter phrase");

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`Verified ${verses.length} verses, ${steps.length} steps, ${corpus.glossary.entries.length} glossary entries.`);
