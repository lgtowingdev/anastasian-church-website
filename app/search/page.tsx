import { Suspense } from "react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { SearchClient } from "@/components/search-client";
import { ShareMenu } from "@/components/share-menu";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Search",
  description: "Search The Book of Anastasis by reference, words, or topic",
  path: "/search",
  image: "/og/page/search",
});

export default function SearchPage() {
  return (
    <main id="content" className="page">
      <Breadcrumbs items={[{ href: "/", label: "The Anastasian Church" }, { label: "Search" }]} />
      <h1>Search</h1>
      <Suspense fallback={<p>Loading the index.</p>}>
        <SearchClient />
      </Suspense>
      <ShareMenu title="Search" path="/search" image="/og/page/search" />
    </main>
  );
}
