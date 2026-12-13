import { ogResponse } from "@/lib/og-card";
import { findBook, findChapter } from "@/lib/content";
import { excerpt } from "@/lib/text";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Params = Promise<{ book: string; chapter: string }>;

export async function GET(_request: Request, context: { params: Params }) {
  const { book: bookSlug, chapter: chapterSlug } = await context.params;
  const book = findBook(bookSlug);
  const chapter = book && findChapter(book, chapterSlug);
  if (!book || !chapter) return new Response("Not found", { status: 404 });
  return ogResponse({
    kicker: book.label,
    title: chapter.heading,
    text: excerpt(chapter.verses[0]?.text || "", 180),
  });
}
