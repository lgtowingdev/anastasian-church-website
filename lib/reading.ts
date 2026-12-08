import { getCorpus } from "./content";
import { chapterPath } from "./paths";
import type { Book, Chapter } from "./types";

export type ReadingStop = {
  href: string;
  label: string;
  title: string;
};

export type PickerChapter = {
  slug: string;
  mark: string;
  href: string;
};

export type PickerBook = {
  slug: string;
  label: string;
  title: string;
  chapters: PickerChapter[];
};

function chapterMark(chapter: Chapter): string {
  if (chapter.kind === "prologue") return "P";
  if (chapter.kind === "epilogue") return "E";
  return chapter.slug;
}

function bookLabel(book: Book): string {
  return book.slug === "closing" ? book.label : book.label;
}

export function readingStops(): ReadingStop[] {
  const corpus = getCorpus();
  const stops: ReadingStop[] = [];
  for (const book of corpus.books) {
    for (const chapter of book.chapters) {
      const label = book.slug === "closing" ? `Closing ${chapter.slug}` : `${book.label} ${chapterMark(chapter)}`;
      stops.push({
        href: chapterPath(book, chapter),
        label,
        title: `${bookLabel(book)} · ${chapter.heading}`,
      });
    }
  }
  stops.push({
    href: "/book/appendix",
    label: "Appendix",
    title: corpus.appendix.title,
  });
  return stops;
}

export function neighborStops(href: string): { prev: ReadingStop | null; next: ReadingStop | null } {
  const list = readingStops();
  const index = list.findIndex((stop) => stop.href === href);
  return {
    prev: index > 0 ? list[index - 1] : null,
    next: index >= 0 && index < list.length - 1 ? list[index + 1] : null,
  };
}

export function pickerBooks(): PickerBook[] {
  const corpus = getCorpus();
  const books: PickerBook[] = corpus.books.map((book) => ({
    slug: book.slug,
    label: book.slug === "closing" ? book.label : book.label,
    title: book.slug === "closing" ? book.label : book.title,
    chapters: book.chapters.map((chapter) => ({
      slug: chapter.slug,
      mark: chapterMark(chapter),
      href: chapterPath(book, chapter),
    })),
  }));
  books.push({
    slug: "appendix",
    label: "Appendix",
    title: corpus.appendix.title,
    chapters: [{ slug: "appendix", mark: "1", href: "/book/appendix" }],
  });
  return books;
}

export function barLabelFor(href: string): string {
  return readingStops().find((stop) => stop.href === href)?.label ?? "Read";
}
