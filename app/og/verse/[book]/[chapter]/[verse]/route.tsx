import { ogResponse } from "@/lib/og-card";
import { findBook, findChapter } from "@/lib/content";
import { verseIdFromSlug, verseLabel } from "@/lib/paths";
import { excerpt } from "@/lib/text";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Params = Promise<{ book: string; chapter: string; verse: string }>;

export async function GET(_request: Request, context: { params: Params }) {
  const { book: bookSlug, chapter: chapterSlug, verse } = await context.params;
  const book = findBook(bookSlug);
  const chapter = book && findChapter(book, chapterSlug);
  const id = verseIdFromSlug(verse);
  const found = chapter?.verses.find((item) => item.id === id);
  if (!book || !chapter || !found) return new Response("Not found", { status: 404 });
  return ogResponse({
    kicker: book.label,
    title: verseLabel(book, found.id),
    text: excerpt(found.text, 220),
  });
}
