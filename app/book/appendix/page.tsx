import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { ReaderShell } from "@/components/reader-shell";
import { RichText } from "@/components/rich-text";
import { ShareMenu } from "@/components/share-menu";
import { getCorpus } from "@/lib/content";
import { neighborStops, pickerBooks } from "@/lib/reading";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { excerpt } from "@/lib/text";

export function generateMetadata() {
  const appendix = getCorpus().appendix;
  return pageMetadata({
    title: appendix.title,
    description: excerpt(appendix.intro, 160),
    path: "/book/appendix",
    image: "/og/page/appendix",
  });
}

export default function AppendixPage() {
  const appendix = getCorpus().appendix;
  const neighbors = neighborStops("/book/appendix");
  return (
    <main id="content" className="page reader-page">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "The Anastasian Church", path: "/" },
          { name: "The Book of Anastasis", path: "/book" },
          { name: appendix.title, path: "/book/appendix" },
        ])}
      />
      <Breadcrumbs
        items={[
          { href: "/", label: "The Anastasian Church" },
          { href: "/book", label: "The Book of Anastasis" },
          { label: appendix.title },
        ]}
      />
      <ReaderShell path="/book/appendix" barLabel="Appendix" books={pickerBooks()} prev={neighbors.prev} next={neighbors.next}>
      <h1>{appendix.title}</h1>
      <RichText markdown={appendix.intro} />
      <ShareMenu title={appendix.title} path="/book/appendix" image="/og/page/appendix" />
      {appendix.items.map((item) => (
        <section key={item.number} id={`q${item.number}`} className="group">
          <h2>
            {item.number}. {item.title}
          </h2>
          <RichText markdown={item.body} />
        </section>
      ))}
      </ReaderShell>
    </main>
  );
}
