import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Book, Chapter, Corpus, Verse, Video } from "./types";

let corpusCache: Corpus | null = null;
let videoCache: Video[] | null = null;

export function getCorpus(): Corpus {
  if (!corpusCache) {
    const raw = readFileSync(join(process.cwd(), "content/generated/corpus.json"), "utf8");
    corpusCache = JSON.parse(raw) as Corpus;
  }
  return corpusCache;
}

export function getVideos(): Video[] {
  if (!videoCache) {
    const raw = readFileSync(join(process.cwd(), "content/generated/videos.json"), "utf8");
    videoCache = JSON.parse(raw) as Video[];
  }
  return videoCache;
}

export type ChapterRef = { book: Book; chapter: Chapter };
export type VerseRef = { book: Book; chapter: Chapter; verse: Verse };

let chapterOrder: ChapterRef[] | null = null;
let verseOrder: VerseRef[] | null = null;

function orders(): { chapters: ChapterRef[]; verses: VerseRef[] } {
  if (!chapterOrder || !verseOrder) {
    const chapters: ChapterRef[] = [];
    const verses: VerseRef[] = [];
    for (const book of getCorpus().books) {
      for (const chapter of book.chapters) {
        chapters.push({ book, chapter });
        for (const verse of chapter.verses) verses.push({ book, chapter, verse });
      }
    }
    chapterOrder = chapters;
    verseOrder = verses;
  }
  return { chapters: chapterOrder, verses: verseOrder };
}

export function allChapters(): ChapterRef[] {
  return orders().chapters;
}

export function allVerses(): VerseRef[] {
  return orders().verses;
}

export function neighborChapters(bookSlug: string, chapterSlug: string): {
  prev: ChapterRef | null;
  next: ChapterRef | null;
} {
  const list = allChapters();
  const index = list.findIndex((item) => item.book.slug === bookSlug && item.chapter.slug === chapterSlug);
  return {
    prev: index > 0 ? list[index - 1] : null,
    next: index >= 0 && index < list.length - 1 ? list[index + 1] : null,
  };
}

export function neighborVerses(bookSlug: string, chapterSlug: string, verseId: string): {
  prev: VerseRef | null;
  next: VerseRef | null;
} {
  const list = allVerses();
  const index = list.findIndex(
    (item) => item.book.slug === bookSlug && item.chapter.slug === chapterSlug && item.verse.id === verseId,
  );
  return {
    prev: index > 0 ? list[index - 1] : null,
    next: index >= 0 && index < list.length - 1 ? list[index + 1] : null,
  };
}

export function findBook(slug: string): Book | undefined {
  return getCorpus().books.find((book) => book.slug === slug);
}

export function findChapter(book: Book, slug: string): Chapter | undefined {
  return book.chapters.find((chapter) => chapter.slug === slug);
}
