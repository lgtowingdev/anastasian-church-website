import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { Prose } from "@/components/rich-text";
import { ShareMenu } from "@/components/share-menu";
import { findBook, getCorpus } from "@/lib/content";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { plain } from "@/lib/text";

type Params = Promise<{ book: string }>;

export function generateStaticParams() {
  return getCorpus().books.map((book) => ({ book: book.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Params }) {
  const { book: slug } = await params;
  const book = findBook(slug);
  if (!book) return {};
  const title = book.slug === "closing" ? book.label : `${book.label} — ${book.title}`;
  return pageMetadata({
    title,
    description: plain(book.subtitle) || title,
    path: `/book/${book.slug}`,
    image: `/og/page/book-${book.slug}`,
  });
}

export default async function BookPage({ params }: { params: Params }) {
  const { book: slug } = await params;
  const book = findBook(slug);
  if (!book) notFound();
  const title = book.slug === "closing" ? book.label : `${book.label} — ${book.title}`;
  return (
    <main id="content" className="page">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "The Anastasian Church", path: "/" },
          { name: "The Book of Anastasis", path: "/book" },
          { name: title, path: `/book/${book.slug}` },
        ])}
      />
      <Breadcrumbs
        items={[
          { href: "/", label: "The Anastasian Church" },
          { href: "/book", label: "The Book of Anastasis" },
          { label: title },
        ]}
      />
      <p className="kicker">{book.label}</p>
      <h1>{book.slug === "closing" ? book.label : book.title}</h1>
      {book.subtitle ? <Prose text={book.subtitle} /> : null}
      <ShareMenu title={title} path={`/book/${book.slug}`} image={`/og/page/book-${book.slug}`} />
      <ul className="chapter-list">
        {book.chapters.map((chapter) => (
          <li key={chapter.slug}>
            <a href={`/book/${book.slug}/chapter/${chapter.slug}`}>
              <span>{chapter.heading}</span>
              <span className="muted">{chapter.verses.length}</span>
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
