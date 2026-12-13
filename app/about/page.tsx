import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ShareMenu } from "@/components/share-menu";
import { pageMetadata } from "@/lib/seo";
import { CHANNEL } from "@/lib/site";
import { excerpt } from "@/lib/text";

const about = readFileSync(join(process.cwd(), "content/youtube-about.txt"), "utf8").trim();

export const metadata = pageMetadata({
  title: "About",
  description: excerpt(about, 180),
  path: "/about",
  image: "/og/page/about",
});

function linkify(text: string) {
  return text.split(/(https?:\/\/[^\s]+)/g).map((part, index) =>
    part.startsWith("http") ? (
      <a key={index} href={part} target="_blank" rel="noopener noreferrer">
        {part}
      </a>
    ) : (
      <span key={index}>{part}</span>
    ),
  );
}

export default function AboutPage() {
  const paragraphs = about.split(/\n{2,}/);
  return (
    <main id="content" className="page">
      <Breadcrumbs items={[{ href: "/", label: "The Anastasian Church" }, { label: "About" }]} />
      <h1>The Anastasian Church</h1>
      {paragraphs.map((paragraph, index) => (
        <p key={index}>{linkify(paragraph)}</p>
      ))}
      <p>
        <a href={CHANNEL.url} target="_blank" rel="noopener noreferrer">
          YouTube {CHANNEL.handle}
        </a>
      </p>
      <ShareMenu title="The Anastasian Church" path="/about" image="/og/page/about" />
    </main>
  );
}
