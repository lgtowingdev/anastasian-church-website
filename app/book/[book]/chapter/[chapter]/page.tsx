import { notFound } from "next/navigation";
import { BookBanner } from "@/components/book-banner";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { ReaderShell } from "@/components/reader-shell";
import { Inline } from "@/components/rich-text";
import { ShareMenu } from "@/components/share-menu";
import { Sign } from "@/components/sign";
import { findBook, findChapter, getCorpus } from "@/lib/content";
import { chapterPath, verseLabel, versePath } from "@/lib/paths";
import { barLabelFor, neighborStops, pickerBooks } from "@/lib/reading";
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

function verseMark(id: string): string {
  const index = id.indexOf(":");
  return index < 0 ? id : id.slice(index + 1);
}

function VerseWords({ text }: { text: string }) {
  const parts = text.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean);
  if (parts.length <= 1) {
    return <Inline text={(parts[0] || "").replace(/\n+/g, " ")} />;
  }
  return (
    <span className="verse-block">
      {parts.map((part, index) => (
        <span className="verse-para" key={index}>
          <Inline text={part.replace(/\n+/g, " ")} />
        </span>
      ))}
    </span>
  );
}

export default async function ChapterPage({ params }: { params: Params }) {
  const { book: bookSlug, chapter: chapterSlug } = await params;
  const book = findBook(bookSlug);
  const chapter = book && findChapter(book, chapterSlug);
  if (!book || !chapter) notFound();
  const path = chapterPath(book, chapter);
  const bookTitle = book.slug === "closing" ? book.label : `${book.label} — ${book.title}`;
  const neighbors = neighborStops(path);
  return (
    <main id="content" className="page reader-page">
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
      <ReaderShell path={path} barLabel={barLabelFor(path)} books={pickerBooks()} prev={neighbors.prev} next={neighbors.next}>
        <h1>{chapter.heading}</h1>
        <ShareMenu
          title={`${book.label} · ${chapter.heading}`}
          path={path}
          image={`/og/chapter/${book.slug}/${chapter.slug}`}
        />
        <p className="scripture-flow">
          {chapter.verses.map((verse) => (
            <span
              className="verse-inline"
              id={verse.id}
              key={verse.id}
              data-verse={verse.id}
              data-path={versePath(book, chapter, verse)}
              data-title={verseLabel(book, verse.id)}
              data-text={plain(verse.text)}
            >
              <a className="verse-sup" href={versePath(book, chapter, verse)}>
                {verseMark(verse.id)}
              </a>
              <VerseWords text={verse.text} />
              {verse.showSign ? <Sign variant="inline" /> : null}{" "}
            </span>
          ))}
        </p>
        <BookBanner variant="quiet" />
      </ReaderShell>
    </main>
  );
}
