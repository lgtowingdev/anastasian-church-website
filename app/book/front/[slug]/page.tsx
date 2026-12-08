import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { RichText } from "@/components/rich-text";
import { ShareMenu } from "@/components/share-menu";
import { getCorpus } from "@/lib/content";
import { frontPath } from "@/lib/paths";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { excerpt, plain } from "@/lib/text";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return getCorpus().front.map((section) => ({ slug: section.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Params }) {
  const { slug } = await params;
  const section = getCorpus().front.find((item) => item.slug === slug);
  if (!section) return {};
  return pageMetadata({
    title: section.title,
    description: excerpt(plain(section.body) || section.title, 160),
    path: frontPath(section.slug),
    image: `/og/page/front-${section.slug}`,
  });
}

export default async function FrontPage({ params }: { params: Params }) {
  const { slug } = await params;
  const section = getCorpus().front.find((item) => item.slug === slug);
  if (!section) notFound();
  const path = frontPath(section.slug);
  return (
    <main id="content" className="page">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "The Anastasian Church", path: "/" },
          { name: "The Book of Anastasis", path: "/book" },
          { name: section.title, path },
        ])}
      />
      <Breadcrumbs
        items={[
          { href: "/", label: "The Anastasian Church" },
          { href: "/book", label: "The Book of Anastasis" },
          { label: section.title },
        ]}
      />
      <h1>{section.title}</h1>
      <RichText markdown={section.body} />
      <ShareMenu title={section.title} path={path} image={`/og/page/front-${section.slug}`} />
    </main>
  );
}
