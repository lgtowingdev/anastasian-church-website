import { readFileSync } from "node:fs";
import { join } from "node:path";
import { BookBanner } from "@/components/book-banner";
import { ContinueReading } from "@/components/continue-reading";
import { JsonLd } from "@/components/json-ld";
import { Sign } from "@/components/sign";
import { ShareMenu } from "@/components/share-menu";
import { getCorpus } from "@/lib/content";
import { bookJsonLd, pageMetadata } from "@/lib/seo";
import { excerpt } from "@/lib/text";

const about = readFileSync(join(process.cwd(), "content/youtube-about.txt"), "utf8").trim();

export const metadata = pageMetadata({
  title: "The Anastasian Church",
  description: excerpt(about.split("\n\n")[0], 180),
  path: "/",
  image: "/og/home",
});

export default function HomePage() {
  const corpus = getCorpus();
  return (
    <main id="content" className="page">
      <JsonLd data={bookJsonLd()} />
      <section className="hero">
        <div className="frame">
          <p className="eyebrow">The Book of</p>
          <p className="display-title">Anastasis</p>
          <p className="italic-line">The Anastasian Scriptures</p>
          <Sign variant="hero" />
          <p className="motto">We restore. We prepare. We rise.</p>
          <h1>The Anastasian Church</h1>
        </div>
      </section>
      <div className="actions">
        <ContinueReading />
        <a className="btn" href="/book">
          Read
        </a>
        <a className="btn" href="/videos">
          Videos
        </a>
        <a className="btn" href="/search">
          Search
        </a>
      </div>
      <BookBanner variant="feature" />
      <ShareMenu title="The Anastasian Church" path="/" image="/og/home" />
      <h2>The Book of Anastasis</h2>
      <ul className="book-list">
        {corpus.books.map((book) => (
          <li key={book.slug}>
            <a href={`/book/${book.slug}`}>
              <span>{book.slug === "closing" ? book.label : `${book.label} — ${book.title}`}</span>
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
