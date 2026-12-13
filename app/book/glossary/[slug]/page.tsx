import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { Prose } from "@/components/rich-text";
import { ShareMenu } from "@/components/share-menu";
import { getCorpus } from "@/lib/content";
import { glossaryPath } from "@/lib/paths";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { excerpt } from "@/lib/text";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return getCorpus().glossary.entries.map((entry) => ({ slug: entry.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Params }) {
  const { slug } = await params;
  const entry = getCorpus().glossary.entries.find((item) => item.slug === slug);
  if (!entry) return {};
  return pageMetadata({
    title: entry.term,
    description: excerpt(entry.body, 160),
    path: glossaryPath(entry.slug),
    image: `/og/page/glossary-${entry.slug}`,
  });
}

export default async function GlossaryEntryPage({ params }: { params: Params }) {
  const { slug } = await params;
  const entry = getCorpus().glossary.entries.find((item) => item.slug === slug);
  if (!entry) notFound();
  const path = glossaryPath(entry.slug);
  return (
    <main id="content" className="page">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "The Anastasian Church", path: "/" },
          { name: "Glossary", path: "/book/glossary" },
          { name: entry.term, path },
        ])}
      />
      <Breadcrumbs
        items={[
          { href: "/", label: "The Anastasian Church" },
          { href: "/book/glossary", label: "Glossary" },
          { label: entry.term },
        ]}
      />
      <h1>{entry.term}</h1>
      <Prose text={entry.body} />
      <ShareMenu title={entry.term} path={path} text={entry.body} image={`/og/page/glossary-${entry.slug}`} />
    </main>
  );
}
