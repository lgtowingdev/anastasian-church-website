import { ogResponse } from "@/lib/og-card";
import { getCorpus } from "@/lib/content";
import { readPlaylists } from "@/lib/site";
import { excerpt } from "@/lib/text";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

const fixed: Record<string, { title: string; text?: string }> = {
  about: { title: "The Anastasian Church" },
  search: { title: "Search", text: "Reference, words, or topic" },
  videos: { title: "Videos" },
  topics: { title: "Topics", text: "Glossary entries and chapter titles" },
  book: { title: "The Book of Anastasis", text: "The Anastasian Scriptures" },
  appendix: { title: "Nine Questions for Self-Examination" },
  glossary: { title: "Glossary" },
  "get-the-book": { title: "The Book of Anastasis", text: "Paperback and Kindle" },
};

export async function GET(_request: Request, context: { params: Params }) {
  const { slug } = await context.params;
  if (fixed[slug]) return ogResponse(fixed[slug]);
  const corpus = getCorpus();
  const bookSlug = slug.startsWith("book-") ? slug.slice(5) : null;
  if (bookSlug) {
    const book = corpus.books.find((item) => item.slug === bookSlug);
    if (!book) return new Response("Not found", { status: 404 });
    const title = book.slug === "closing" ? book.label : `${book.label} — ${book.title}`;
    return ogResponse({ kicker: "THE BOOK OF ANASTASIS", title });
  }
  const frontSlug = slug.startsWith("front-") ? slug.slice(6) : null;
  if (frontSlug) {
    const section = corpus.front.find((item) => item.slug === frontSlug);
    if (!section) return new Response("Not found", { status: 404 });
    return ogResponse({ title: section.title, text: excerpt(section.body, 180) });
  }
  const glossarySlug = slug.startsWith("glossary-") ? slug.slice(9) : null;
  if (glossarySlug) {
    const entry = corpus.glossary.entries.find((item) => item.slug === glossarySlug);
    if (!entry) return new Response("Not found", { status: 404 });
    return ogResponse({ kicker: "GLOSSARY", title: entry.term, text: excerpt(entry.body, 180) });
  }
  const playlistSlug = slug.startsWith("playlist-") ? slug.slice(9) : null;
  if (playlistSlug) {
    const playlist = readPlaylists().find((item) => item.slug === playlistSlug);
    if (!playlist) return new Response("Not found", { status: 404 });
    return ogResponse({ title: playlist.title });
  }
  return new Response("Not found", { status: 404 });
}
