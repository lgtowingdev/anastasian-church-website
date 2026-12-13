import type { Book, Chapter, Verse } from "./types";

export function verseSlug(id: string): string {
  const index = id.indexOf(":");
  if (index < 0) return id;
  return `${id.slice(0, index)}.${id.slice(index + 1)}`;
}

export function verseIdFromSlug(slug: string): string {
  const index = slug.indexOf(".");
  if (index < 0) return slug;
  return `${slug.slice(0, index)}:${slug.slice(index + 1)}`;
}

export function bookPath(book: Pick<Book, "slug">): string {
  return `/book/${book.slug}`;
}

export function chapterPath(book: Pick<Book, "slug">, chapter: Pick<Chapter, "slug">): string {
  return `/book/${book.slug}/chapter/${chapter.slug}`;
}

export function chapterHash(book: Pick<Book, "slug">, chapter: Pick<Chapter, "slug">, verseId: string): string {
  return `${chapterPath(book, chapter)}#${verseId}`;
}

export function versePath(
  book: Pick<Book, "slug">,
  chapter: Pick<Chapter, "slug">,
  verse: Pick<Verse, "id">,
): string {
  return `${chapterPath(book, chapter)}/verse/${verseSlug(verse.id)}`;
}

export function frontPath(slug: string): string {
  return `/book/front/${slug}`;
}

export function glossaryPath(slug?: string): string {
  return slug ? `/book/glossary/${slug}` : "/book/glossary";
}

export function videoPath(id: string): string {
  return `/videos/${id}`;
}

export function playlistPath(slug: string): string {
  return `/videos/playlist/${slug}`;
}

export function verseLabel(book: Pick<Book, "slug" | "label">, verseId: string): string {
  if (book.slug === "closing") return `Closing Teachings ${verseId}`;
  return `${book.label} ${verseId}`;
}
