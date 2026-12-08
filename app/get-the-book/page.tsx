import { BookBanner } from "@/components/book-banner";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { ShareMenu } from "@/components/share-menu";
import { bookJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "The Book of Anastasis",
  description: "Paperback and Kindle",
  path: "/get-the-book",
  image: "/og/page/get-the-book",
});

export default function GetTheBookPage() {
  return (
    <main id="content" className="page">
      <JsonLd data={bookJsonLd()} />
      <Breadcrumbs items={[{ href: "/", label: "The Anastasian Church" }, { label: "The Book of Anastasis" }]} />
      <h1>The Book of Anastasis</h1>
      <p>Paperback and Kindle</p>
      <BookBanner variant="feature" />
      <ShareMenu title="The Book of Anastasis" path="/get-the-book" image="/og/page/get-the-book" />
    </main>
  );
}
