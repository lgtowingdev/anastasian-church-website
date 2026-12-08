import { BookBanner } from "@/components/book-banner";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { ShareMenu } from "@/components/share-menu";
import { getCorpus } from "@/lib/content";
import { frontPath } from "@/lib/paths";
import { bookJsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "The Book of Anastasis",
  description: "The Anastasian Scriptures",
  path: "/book",
  image: "/og/page/book",
});

export default function BookIndexPage() {
  const corpus = getCorpus();
  const crumbs = [
    { href: "/", label: "The Anastasian Church" },
    { label: "The Book of Anastasis" },
  ];
  return (
    <main id="content" className="page">
      <JsonLd data={[bookJsonLd(), breadcrumbJsonLd([{ name: "The Anastasian Church", path: "/" }, { name: "The Book of Anastasis", path: "/book" }])]} />
      <Breadcrumbs items={crumbs} />
      <h1>The Book of Anastasis</h1>
      <p className="italic-line">The Anastasian Scriptures</p>
      <BookBanner variant="feature" />
      <ShareMenu title="The Book of Anastasis" path="/book" image="/og/page/book" />
      <h2>Pages</h2>
      <ul className="chapter-list">
        {corpus.front.map((section) => (
          <li key={section.slug}>
            <a href={frontPath(section.slug)}>{section.title}</a>
          </li>
        ))}
      </ul>
      {corpus.books.map((book) => (
        <section key={book.slug} className="group">
          <h2>
            <a href={`/book/${book.slug}`}>{book.slug === "closing" ? book.label : `${book.label} — ${book.title}`}</a>
          </h2>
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
        </section>
      ))}
      <h2>
        <a href="/book/appendix">{corpus.appendix.title}</a>
      </h2>
      <h2>
        <a href="/book/glossary">Glossary</a>
      </h2>
    </main>
  );
}
