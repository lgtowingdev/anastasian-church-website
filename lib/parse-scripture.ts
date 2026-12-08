import { sanitizeScripture } from "./sanitize-scripture";
import { slugify } from "./text";
import type {
  Appendix,
  Book,
  Chapter,
  ChapterKind,
  Corpus,
  FrontSection,
  Glossary,
  GlossaryEntry,
  Verse,
} from "./types";

const VERSE_RE = /^\*\*((?:\d+:\d+[a-z]*)|(?:[PE]:\d+[a-z]*))\*\*(?:[ \t]+(.*))?$/;
const ROMAN: Record<string, string> = {
  I: "1",
  II: "2",
  III: "3",
  IV: "4",
  V: "5",
  VI: "6",
  VII: "7",
  VIII: "8",
};

function stripHeading(line: string): { text: string; dataBook?: string } {
  const attr = line.match(/\{([^}]*)\}\s*$/);
  let dataBook: string | undefined;
  if (attr) {
    const found = attr[1].match(/data-book="([^"]*)"/);
    if (found) dataBook = found[1];
  }
  const text = line.replace(/\{[^}]*\}\s*$/, "").trim();
  return { text, dataBook };
}

/** Front matter only. Verse text must not pass through this: brackets in verses are words. */
function cleanBlock(src: string): string {
  let s = src.replace(/!\[[^\]]*\]\([^)]*\)(?:\{[^}]*\})?/g, "\n\n{{SIGN}}\n\n");
  s = s.replace(/\[([^\]]+)\]\{[^}]*\}/g, "$1");
  s = s.replace(/\{[^}]*\}/g, "");
  s = s.replace(/^:::\s*.*$/gm, "");
  s = s.replace(/^\|\s?/gm, "");
  return s.replace(/[ \t]+$/gm, "").replace(/\n{3,}/g, "\n\n").trim();
}

function extractDiv(src: string, name: string): string | null {
  const re = new RegExp(`:::\\s*\\{\\.${name}[^}]*\\}\\n([\\s\\S]*?)\\n:::`, "m");
  const match = src.match(re);
  return match ? match[1] : null;
}

function parseChapterHeading(text: string): {
  slug: string;
  kind: ChapterKind;
  number: number | null;
  heading: string;
} {
  const heading = text.trim();
  const step = heading.match(/^Step\s+(\d+):\s+.+$/);
  if (step) return { slug: step[1], kind: "step", number: Number(step[1]), heading };
  const chapter = heading.match(/^Chapter\s+(\d+)\s+—\s+.+$/);
  if (chapter) return { slug: chapter[1], kind: "chapter", number: Number(chapter[1]), heading };
  if (/^Prologue\s+—\s+.+$/.test(heading)) {
    return { slug: "prologue", kind: "prologue", number: null, heading };
  }
  if (/^Epilogue\s+—\s+.+$/.test(heading)) {
    return { slug: "epilogue", kind: "epilogue", number: null, heading };
  }
  throw new Error(`Unrecognized chapter heading: ${heading}`);
}

function parseVerses(lines: string[], where: string): Verse[] {
  const verses: Verse[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const match = line.match(VERSE_RE);
    if (!match) {
      if (line.trim() && !line.startsWith(":::")) {
        throw new Error(`Unexpected line in ${where}: ${line.slice(0, 120)}`);
      }
      i += 1;
      continue;
    }
    const id = match[1];
    const first = match[2] ?? "";
    const extra: string[] = [];
    let showSign = false;
    i += 1;
    while (i < lines.length) {
      const next = lines[i];
      if (VERSE_RE.test(next) || next.startsWith("#")) break;
      if (next.startsWith(":::")) {
        i += 1;
        continue;
      }
      if (/!\[[^\]]*\]\(/.test(next)) {
        showSign = true;
        i += 1;
        continue;
      }
      extra.push(next);
      i += 1;
    }
    const text = [first, ...extra]
      .join("\n")
      .replace(/\{[^}]*\}/g, "")
      .replace(/[ \t]+$/gm, "")
      .replace(/^\n+|\n+$/g, "");
    if (!text.trim()) throw new Error(`Empty verse ${where} ${id}`);
    if (verses.some((verse) => verse.id === id)) {
      throw new Error(`Duplicate verse ${where} ${id}`);
    }
    verses.push(showSign ? { id, text, showSign: true } : { id, text });
  }
  return verses;
}

function parseChapters(body: string, where: string): { subtitle: string; chapters: Chapter[] } {
  const lines = body.split("\n");
  let i = 0;
  while (i < lines.length && !lines[i].trim()) i += 1;
  let subtitle = "";
  if (lines[i]?.includes("book-sub")) {
    const buf: string[] = [];
    i += 1;
    while (i < lines.length && lines[i].trim() !== ":::") {
      buf.push(lines[i]);
      i += 1;
    }
    if (lines[i]?.trim() === ":::") i += 1;
    subtitle = cleanBlock(buf.join("\n"));
  }
  const chapters: Chapter[] = [];
  while (i < lines.length) {
    if (!lines[i].startsWith("## ")) {
      if (lines[i].trim() && !lines[i].startsWith(":::")) {
        throw new Error(`Unexpected line before chapter in ${where}: ${lines[i].slice(0, 120)}`);
      }
      i += 1;
      continue;
    }
    const headingText = stripHeading(lines[i].replace(/^##\s+/, "")).text;
    const meta = parseChapterHeading(headingText);
    i += 1;
    const buf: string[] = [];
    while (i < lines.length && !lines[i].startsWith("## ") && !lines[i].startsWith("# ")) {
      buf.push(lines[i]);
      i += 1;
    }
    const verses = parseVerses(buf, `${where} / ${meta.heading}`);
    if (verses.length === 0) throw new Error(`Chapter has no verses: ${where} / ${meta.heading}`);
    chapters.push({ ...meta, verses });
  }
  return { subtitle, chapters };
}

function parseBook(heading: string, dataBook: string | undefined, body: string, kind: "book" | "closing"): Book {
  if (kind === "closing") {
    const parsed = parseChapters(body, "Closing Teachings");
    return {
      slug: "closing",
      roman: "CT",
      label: "Closing Teachings",
      title: "Closing Teachings",
      heading,
      subtitle: parsed.subtitle,
      chapters: parsed.chapters,
    };
  }
  const match = heading.match(/^BOOK\s+([IVX]+)\s+—\s+(.+)$/);
  if (!match) throw new Error(`Unrecognized book heading: ${heading}`);
  const roman = match[1];
  const slug = ROMAN[roman];
  if (!slug) throw new Error(`Unrecognized book numeral: ${roman}`);
  let label = `Book ${roman}`;
  let title = match[2];
  if (dataBook) {
    const parts = dataBook.split(" · ");
    if (parts.length === 2) {
      label = parts[0];
      title = parts[1];
    }
  }
  const parsed = parseChapters(body, label);
  return {
    slug,
    roman,
    label,
    title,
    heading,
    subtitle: parsed.subtitle,
    chapters: parsed.chapters,
  };
}

function parseAppendix(heading: string, body: string): Appendix {
  const cleaned = cleanBlock(body);
  const lines = cleaned.split("\n");
  const intro: string[] = [];
  const items: Appendix["items"] = [];
  let current: { number: number; title: string; lines: string[] } | null = null;
  const itemRe = /^\*\*(\d+)\.\s+(.+?)\*\*\s*(.*)$/;
  for (const line of lines) {
    const match = line.match(itemRe);
    if (match) {
      if (current) {
        items.push({
          number: current.number,
          title: current.title,
          body: current.lines.join("\n").trim(),
        });
      }
      current = { number: Number(match[1]), title: match[2], lines: match[3] ? [match[3]] : [] };
    } else if (current) {
      current.lines.push(line);
    } else {
      intro.push(line);
    }
  }
  if (current) {
    items.push({
      number: current.number,
      title: current.title,
      body: current.lines.join("\n").trim(),
    });
  }
  return { title: heading, intro: intro.join("\n").trim(), items };
}

function parseGlossary(body: string): Glossary {
  const cleaned = cleanBlock(body);
  const lines = cleaned.split("\n");
  const intro: string[] = [];
  const entries: GlossaryEntry[] = [];
  let current: { term: string; lines: string[] } | null = null;
  const entryRe = /^\*\*(.+)\.\*\*\s*(.*)$/;
  const used = new Set<string>();
  for (const line of lines) {
    const match = line.match(entryRe);
    if (match) {
      if (current) {
        const slug = uniqueSlug(current.term, used);
        entries.push({ slug, term: current.term, body: current.lines.join("\n").trim() });
      }
      current = { term: match[1].trim(), lines: match[2] ? [match[2]] : [] };
    } else if (current) {
      current.lines.push(line);
    } else {
      intro.push(line);
    }
  }
  if (current) {
    const slug = uniqueSlug(current.term, used);
    entries.push({ slug, term: current.term, body: current.lines.join("\n").trim() });
  }
  return { intro: intro.join("\n").trim(), entries };
}

function uniqueSlug(term: string, used: Set<string>): string {
  const base = slugify(term);
  let slug = base;
  let n = 2;
  while (used.has(slug)) {
    slug = `${base}-${n}`;
    n += 1;
  }
  used.add(slug);
  return slug;
}

function frontSlug(title: string): string {
  if (title.startsWith("The Foundational Statement")) return "foundational-statement";
  if (title.startsWith("How to Read")) return "how-to-read";
  return slugify(title);
}

export function parseScripture(markdown: string): Corpus {
  const md = sanitizeScripture(markdown);
  const first = md.search(/^# /m);
  const preamble = first === -1 ? md : md.slice(0, first);
  const rest = first === -1 ? "" : md.slice(first);
  const front: FrontSection[] = [];

  const titleRaw = extractDiv(preamble, "titlepage");
  if (titleRaw) {
    const body = cleanBlock(titleRaw);
    const lines = body.split("\n");
    const title = lines[0]?.trim() || "THE BOOK OF ANASTASIS";
    front.push({ slug: "title-page", title, body: lines.slice(1).join("\n").trim() });
  }
  const dedicationRaw = extractDiv(preamble, "dedication");
  if (dedicationRaw) {
    const body = cleanBlock(dedicationRaw);
    const lines = body.split("\n");
    const title = lines[0]?.trim() || "DEDICATION";
    front.push({ slug: "dedication", title, body: lines.slice(1).join("\n").trim() });
  }

  const books: Book[] = [];
  let appendix: Appendix = { title: "", intro: "", items: [] };
  let glossary: Glossary = { intro: "", entries: [] };
  const parts = rest.split(/^(?=# )/m).filter((part) => part.trim());
  for (const part of parts) {
    const nl = part.indexOf("\n");
    const rawHeading = (nl === -1 ? part : part.slice(0, nl)).replace(/^#\s+/, "");
    const body = nl === -1 ? "" : part.slice(nl + 1);
    const { text, dataBook } = stripHeading(rawHeading);
    if (text === "Contents" || text.startsWith("Contents ")) continue;
    if (
      text.startsWith("SCHOLARLY COMMENTARY") ||
      text.startsWith("BIBLIOGRAPHY") ||
      text.startsWith("Editorial")
    ) {
      break;
    }
    if (text.startsWith("BOOK ")) {
      books.push(parseBook(text, dataBook, body, "book"));
    } else if (text.startsWith("CLOSING TEACHINGS")) {
      books.push(parseBook(text, dataBook, body, "closing"));
    } else if (text.startsWith("APPENDIX")) {
      appendix = parseAppendix(text, body);
    } else if (text.startsWith("GLOSSARY")) {
      glossary = parseGlossary(body);
    } else {
      front.push({ slug: frontSlug(text), title: text, body: cleanBlock(body) });
    }
  }

  if (books.length !== 9) {
    throw new Error(`Expected 8 books plus Closing Teachings, found ${books.length}`);
  }
  return { front, books, appendix, glossary };
}
