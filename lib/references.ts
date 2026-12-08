import type { SearchDoc } from "./types";

const ROMAN: Record<string, string> = {
  ii: "2",
  iii: "3",
  iv: "4",
  vi: "6",
  vii: "7",
  viii: "8",
};

function bookToken(token: string): string | null {
  const t = token.toLowerCase().replace(/\./g, "");
  if (t === "closing" || t === "ct") return "closing";
  if (/^[1-8]$/.test(t)) return t;
  if (t === "i") return "1";
  if (t === "v") return "5";
  return ROMAN[t] ?? null;
}

function byReadingOrder(a: SearchDoc, b: SearchDoc): number {
  const book = (a.bookSlug === "closing" ? 9 : Number(a.bookSlug ?? 0)) -
    (b.bookSlug === "closing" ? 9 : Number(b.bookSlug ?? 0));
  if (book !== 0) return book;
  const chapter = chapterRank(a) - chapterRank(b);
  if (chapter !== 0) return chapter;
  return (a.verseId ?? "").localeCompare(b.verseId ?? "");
}

function chapterRank(doc: SearchDoc): number {
  if (doc.chapterKind === "prologue") return -1;
  if (doc.chapterKind === "epilogue") return 1000;
  return doc.chapterNumber ?? 0;
}

/**
 * If the query is a scripture reference, return the matches.
 * Return null when it is not a reference, so full-text search can run.
 */
export function findByReference(docs: SearchDoc[], raw: string): SearchDoc[] | null {
  const original = raw.trim().replace(/\s+/g, " ");
  if (!original) return null;
  const allowBareSingle = /^book\s+/i.test(original);
  let q = original
    .replace(/^book\s+/i, "")
    .replace(/^closing teachings\s+/i, "ct ")
    .replace(/,/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

  const verses = docs.filter((doc) => doc.kind === "verse");
  const chapters = docs.filter((doc) => doc.kind === "chapter");
  const books = docs.filter((doc) => doc.kind === "book");

  const dotted = q.match(/^([1-8])\.(\d+)\.(\d+[a-z]*)$/);
  if (dotted) {
    return verses
      .filter((doc) => doc.bookSlug === dotted[1] && doc.verseId === `${dotted[2]}:${dotted[3]}`)
      .sort(byReadingOrder);
  }

  const stepVerse = q.match(/^step\s+(\d+)\s*[:.]\s*(\d+[a-z]*)$/);
  if (stepVerse) {
    const id = `${stepVerse[1]}:${stepVerse[2]}`;
    return verses
      .filter((doc) => doc.bookSlug === "4" && doc.chapterSlug === stepVerse[1] && doc.verseId === id)
      .sort(byReadingOrder);
  }
  const stepOnly = q.match(/^step\s+(\d+)$/);
  if (stepOnly) {
    return chapters.filter((doc) => doc.bookSlug === "4" && doc.chapterSlug === stepOnly[1]);
  }

  const bookEndVerse = q.match(/^(\S+)\s+(prologue|epilogue)\s*[:.]\s*(\d+[a-z]*)$/);
  if (bookEndVerse) {
    const slug = bookToken(bookEndVerse[1]);
    if (slug) {
      const letter = bookEndVerse[2] === "prologue" ? "P" : "E";
      const id = `${letter}:${bookEndVerse[3]}`;
      return verses
        .filter((doc) => doc.bookSlug === slug && doc.chapterSlug === bookEndVerse[2] && doc.verseId === id)
        .sort(byReadingOrder);
    }
  }

  const bookLetterVerse = q.match(/^(\S+)\s+([pe])\s*[:.]\s*(\d+[a-z]*)$/);
  if (bookLetterVerse) {
    const slug = bookToken(bookLetterVerse[1]);
    if (slug) {
      const id = `${bookLetterVerse[2].toUpperCase()}:${bookLetterVerse[3]}`;
      const chapterSlug = bookLetterVerse[2] === "p" ? "prologue" : "epilogue";
      return verses
        .filter((doc) => doc.bookSlug === slug && doc.chapterSlug === chapterSlug && doc.verseId === id)
        .sort(byReadingOrder);
    }
  }

  const bookChapterVerse = q.match(/^(\S+)\s+(?:chapter\s+|ch\.\s+|ch\s+)?(\d+)\s*[:.]\s*(\d+[a-z]*)$/);
  if (bookChapterVerse) {
    const slug = bookToken(bookChapterVerse[1]);
    if (slug) {
      const id = `${bookChapterVerse[2]}:${bookChapterVerse[3]}`;
      return verses
        .filter((doc) => doc.bookSlug === slug && doc.verseId === id && doc.chapterSlug === bookChapterVerse[2])
        .sort(byReadingOrder);
    }
  }

  const bookChapterWord = q.match(/^(\S+)\s+chapter\s+(\d+)\s+verse\s+(\d+[a-z]*)$/);
  if (bookChapterWord) {
    const slug = bookToken(bookChapterWord[1]);
    if (slug) {
      const id = `${bookChapterWord[2]}:${bookChapterWord[3]}`;
      return verses.filter((doc) => doc.bookSlug === slug && doc.chapterSlug === bookChapterWord[2] && doc.verseId === id);
    }
  }

  const bookEnd = q.match(/^(\S+)\s+(prologue|epilogue)$/);
  if (bookEnd) {
    const slug = bookToken(bookEnd[1]);
    if (slug) return chapters.filter((doc) => doc.bookSlug === slug && doc.chapterSlug === bookEnd[2]);
  }

  const bookChapter = q.match(/^(\S+)\s+(?:chapter\s+|ch\.\s+|ch\s+)?(\d+)$/);
  if (bookChapter) {
    const slug = bookToken(bookChapter[1]);
    if (slug) return chapters.filter((doc) => doc.bookSlug === slug && doc.chapterSlug === bookChapter[2]);
  }

  const bareVerse = q.match(/^(\d+):(\d+[a-z]*)$/);
  if (bareVerse) {
    const id = `${bareVerse[1]}:${bareVerse[2]}`;
    return verses.filter((doc) => doc.verseId === id).sort(byReadingOrder);
  }

  const bareLetter = q.match(/^([pe]):(\d+[a-z]*)$/);
  if (bareLetter) {
    const id = `${bareLetter[1].toUpperCase()}:${bareLetter[2]}`;
    return verses.filter((doc) => doc.verseId === id).sort(byReadingOrder);
  }

  const lone = q.match(/^(\S+)$/);
  if (lone) {
    const slug = bookToken(lone[1]);
    const bareSingle = lone[1] === "i" || lone[1] === "v";
    if (slug && (!bareSingle || allowBareSingle)) {
      return books.filter((doc) => doc.bookSlug === slug);
    }
  }

  return null;
}
