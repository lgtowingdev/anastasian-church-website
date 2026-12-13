import { Breadcrumbs } from "@/components/breadcrumbs";
import { ShareMenu } from "@/components/share-menu";
import { getCorpus } from "@/lib/content";
import { chapterPath, glossaryPath } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Topics",
  description: "Glossary entries and chapter titles from The Book of Anastasis",
  path: "/topics",
  image: "/og/page/topics",
});

export default function TopicsPage() {
  const corpus = getCorpus();
  return (
    <main id="content" className="page">
      <Breadcrumbs items={[{ href: "/", label: "The Anastasian Church" }, { label: "Topics" }]} />
      <h1>Topics</h1>
      <p className="muted">Glossary entries and chapter titles.</p>
      <ShareMenu title="Topics" path="/topics" image="/og/page/topics" />
      <h2>Glossary</h2>
      <ul className="topic-list">
        {corpus.glossary.entries.map((entry) => (
          <li key={entry.slug}>
            <a href={glossaryPath(entry.slug)}>{entry.term}</a>
          </li>
        ))}
      </ul>
      {corpus.books.map((book) => (
        <section key={book.slug} className="group">
          <h2>{book.slug === "closing" ? book.label : `${book.label} — ${book.title}`}</h2>
          <ul className="chapter-list">
            {book.chapters.map((chapter) => (
              <li key={chapter.slug}>
                <a href={chapterPath(book, chapter)}>{chapter.heading}</a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
