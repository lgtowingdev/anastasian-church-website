import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { Prose } from "@/components/rich-text";
import { ShareMenu } from "@/components/share-menu";
import { getCorpus } from "@/lib/content";
import { glossaryPath } from "@/lib/paths";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Glossary",
  description: "Terms of the Anastasian scriptures",
  path: "/book/glossary",
  image: "/og/page/glossary",
});

export default function GlossaryPage() {
  const glossary = getCorpus().glossary;
  return (
    <main id="content" className="page">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "The Anastasian Church", path: "/" },
          { name: "The Book of Anastasis", path: "/book" },
          { name: "Glossary", path: "/book/glossary" },
        ])}
      />
      <Breadcrumbs
        items={[
          { href: "/", label: "The Anastasian Church" },
          { href: "/book", label: "The Book of Anastasis" },
          { label: "Glossary" },
        ]}
      />
      <h1>Glossary</h1>
      {glossary.intro ? <Prose text={glossary.intro} /> : null}
      <ShareMenu title="Glossary" path="/book/glossary" image="/og/page/glossary" />
      <ul className="topic-list">
        {glossary.entries.map((entry) => (
          <li key={entry.slug}>
            <a href={`#${entry.slug}`}>{entry.term}</a>
          </li>
        ))}
      </ul>
      {glossary.entries.map((entry) => (
        <section key={entry.slug} id={entry.slug} className="group">
          <h2>
            <a href={glossaryPath(entry.slug)}>{entry.term}</a>
          </h2>
          <Prose text={entry.body} />
        </section>
      ))}
    </main>
  );
}
