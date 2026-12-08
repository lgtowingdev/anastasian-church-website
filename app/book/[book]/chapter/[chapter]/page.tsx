import { notFound } from "next/navigation";
import { BookBanner } from "@/components/book-banner";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { Prose } from "@/components/rich-text";
import { ShareMenu } from "@/components/share-menu";
import { Sign } from "@/components/sign";
import { findBook, findChapter, getCorpus, neighborChapters } from "@/lib/content";
import { chapterPath, verseLabel, versePath } from "@/lib/paths";
import { breadcrumbJsonLd, chapterJsonLd, pageMetadata } from "@/lib/seo";
import { excerpt, plain } from "@/lib/text";

type Params = Promise<{ book: string; chapter: string }>;

export function generateStaticParams() {
  return getCorpus().books.flatMap((book) =>
    book.chapters.map((chapter) => ({ book: book.slug, chapter: chapter.slug })),
  );
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Params }) {
  const { book: bookSlug, chapter: chapterSlug } = await params;
  const book = findBook(bookSlug);
  const chapter = book && findChapter(book, chapterSlug);
  if (!book || !chapter) return {};
  const path = chapterPath(book, chapter);
  return pageMetadata({
    title: `${book.label} · ${chapter.heading}`,
    description: excerpt(chapter.verses[0]?.text || chapter.heading, 160),
    path,
    image: `/og/chapter/${book.slug}/${chapter.slug}`,
  });
}

export default async function ChapterPage({ params }: { params: Params }) {
  const { book: bookSlug, chapter: chapterSlug } = await params;
  const book = findBook(bookSlug);
  const chapter = book && findChapter(book, chapterSlug);
  if (!book || !chapter) notFound();
  const path = chapterPath(book, chapter);
  const bookTitle = book.slug === "closing" ? book.label : `${book.label} — ${book.title}`;
  const neighbors = neighborChapters(book.slug, chapter.slug);
  return (
    <main id="content" className="page">
      <JsonLd
        data={[
          chapterJsonLd(chapter.heading, path, chapter.number),
          breadcrumbJsonLd([
            { name: "The Anastasian Church", path: "/" },
            { name: "The Book of Anastasis", path: "/book" },
            { name: bookTitle, path: `/book/${book.slug}` },
            { name: chapter.heading, path },
          ]),
        ]}
      />
      <Breadcrumbs
        items={[
          { href: "/", label: "The Anastasian Church" },
          { href: "/book", label: "The Book of Anastasis" },
          { href: `/book/${book.slug}`, label: book.label },
          { label: chapter.heading },
        ]}
      />
      <div className="reader">
        <div className="chapter-jump">
          <details className="mobile-chapters">
            <summary>Chapters</summary>
            <nav className="side-nav" aria-label="Chapters">
              {book.chapters.map((item) => (
                <a key={item.slug} href={chapterPath(book, item)} aria-current={item.slug === chapter.slug ? "page" : undefined}>
                  {item.heading}
                </a>
              ))}
            </nav>
          </details>
          <nav className="side-nav desktop-chapters" aria-label="Chapters">
            {book.chapters.map((item) => (
              <a key={item.slug} href={chapterPath(book, item)} aria-current={item.slug === chapter.slug ? "page" : undefined}>
                {item.heading}
              </a>
            ))}
          </nav>
        </div>
        <article>
          <p className="kicker">{book.label}</p>
          <h1>{chapter.heading}</h1>
          <ShareMenu compact title={`${book.label} · ${chapter.heading}`} path={path} image={`/og/chapter/${book.slug}/${chapter.slug}`} />
          {chapter.verses.map((verse) => (
            <section className="verse" id={verse.id} key={verse.id}>
              <a className="verse-num" href={versePath(book, chapter, verse)}>
                {verse.id}
              </a>
              <div>
                <Prose text={verse.text} className="" />
                {verse.showSign ? <Sign className="sign-inline" /> : null}
                <ShareMenu
                  compact
                  title={verseLabel(book, verse.id)}
                  path={versePath(book, chapter, verse)}
                  text={plain(verse.text)}
                  image={`/og/verse/${book.slug}/${chapter.slug}/${verse.id.replace(":", ".")}`}
                />
              </div>
            </section>
          ))}
          <nav className="pager" aria-label="Chapters">
            {neighbors.prev ? (
              <a rel="prev" href={chapterPath(neighbors.prev.book, neighbors.prev.chapter)}>
                <span>Previous</span>
                {neighbors.prev.chapter.heading}
              </a>
            ) : (
              <span />
            )}
            {neighbors.next ? (
              <a rel="next" href={chapterPath(neighbors.next.book, neighbors.next.chapter)}>
                <span>Next</span>
                {neighbors.next.chapter.heading}
              </a>
            ) : (
              <span />
            )}
          </nav>
          <BookBanner variant="quiet" />
        </article>
      </div>
    </main>
  );
}
