import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { Prose } from "@/components/rich-text";
import { ShareMenu } from "@/components/share-menu";
import { Sign } from "@/components/sign";
import { findBook, findChapter, getCorpus, neighborVerses } from "@/lib/content";
import { chapterHash, chapterPath, verseIdFromSlug, verseLabel, versePath, verseSlug } from "@/lib/paths";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { excerpt, plain } from "@/lib/text";

type Params = Promise<{ book: string; chapter: string; verse: string }>;

export function generateStaticParams() {
  return getCorpus().books.flatMap((book) =>
    book.chapters.flatMap((chapter) =>
      chapter.verses.map((verse) => ({
        book: book.slug,
        chapter: chapter.slug,
        verse: verseSlug(verse.id),
      })),
    ),
  );
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Params }) {
  const { book: bookSlug, chapter: chapterSlug, verse: verseParam } = await params;
  const book = findBook(bookSlug);
  const chapter = book && findChapter(book, chapterSlug);
  const id = verseIdFromSlug(verseParam);
  const verse = chapter?.verses.find((item) => item.id === id);
  if (!book || !chapter || !verse) return {};
  const title = verseLabel(book, verse.id);
  return pageMetadata({
    title,
    description: excerpt(verse.text, 160),
    path: versePath(book, chapter, verse),
    image: `/og/verse/${book.slug}/${chapter.slug}/${verseSlug(verse.id)}`,
  });
}

export default async function VersePage({ params }: { params: Params }) {
  const { book: bookSlug, chapter: chapterSlug, verse: verseParam } = await params;
  const book = findBook(bookSlug);
  const chapter = book && findChapter(book, chapterSlug);
  const id = verseIdFromSlug(verseParam);
  const verse = chapter?.verses.find((item) => item.id === id);
  if (!book || !chapter || !verse) notFound();
  const path = versePath(book, chapter, verse);
  const title = verseLabel(book, verse.id);
  const neighbors = neighborVerses(book.slug, chapter.slug, verse.id);
  const bookTitle = book.slug === "closing" ? book.label : `${book.label} — ${book.title}`;
  return (
    <main id="content" className="page">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "The Anastasian Church", path: "/" },
          { name: "The Book of Anastasis", path: "/book" },
          { name: bookTitle, path: `/book/${book.slug}` },
          { name: chapter.heading, path: chapterPath(book, chapter) },
          { name: verse.id, path },
        ])}
      />
      <Breadcrumbs
        items={[
          { href: "/", label: "The Anastasian Church" },
          { href: "/book", label: "The Book of Anastasis" },
          { href: `/book/${book.slug}`, label: book.label },
          { href: chapterHash(book, chapter, verse.id), label: chapter.heading },
          { label: verse.id },
        ]}
      />
      <p className="kicker">{title}</p>
      <h1>{verse.id}</h1>
      <Prose text={verse.text} />
      {verse.showSign ? <Sign className="sign-inline" /> : null}
      <ShareMenu title={title} path={path} text={plain(verse.text)} image={`/og/verse/${book.slug}/${chapter.slug}/${verseSlug(verse.id)}`} />
      <nav className="pager" aria-label="Verses">
        {neighbors.prev ? (
          <a rel="prev" href={versePath(neighbors.prev.book, neighbors.prev.chapter, neighbors.prev.verse)}>
            <span>Previous</span>
            {verseLabel(neighbors.prev.book, neighbors.prev.verse.id)}
          </a>
        ) : (
          <span />
        )}
        {neighbors.next ? (
          <a rel="next" href={versePath(neighbors.next.book, neighbors.next.chapter, neighbors.next.verse)}>
            <span>Next</span>
            {verseLabel(neighbors.next.book, neighbors.next.verse.id)}
          </a>
        ) : (
          <span />
        )}
      </nav>
    </main>
  );
}
