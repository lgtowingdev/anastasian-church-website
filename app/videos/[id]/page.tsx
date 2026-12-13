import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { LiteYouTube } from "@/components/lite-youtube";
import { ShareMenu } from "@/components/share-menu";
import { getVideos } from "@/lib/content";
import { videoPath } from "@/lib/paths";
import { breadcrumbJsonLd, pageMetadata, videoJsonLd } from "@/lib/seo";
import { readPlaylists } from "@/lib/site";
import { excerpt, formatPublished } from "@/lib/text";

type Params = Promise<{ id: string }>;

export function generateStaticParams() {
  return getVideos().map((video) => ({ id: video.id }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Params }) {
  const { id } = await params;
  const video = getVideos().find((item) => item.id === id);
  if (!video) return {};
  return pageMetadata({
    title: video.title,
    description: excerpt(video.description || video.title, 180),
    path: videoPath(video.id),
    image: `/og/video/${video.id}`,
  });
}

function linkify(text: string) {
  const parts = text.split(/(https?:\/\/[^\s]+)/g);
  return parts.map((part, index) => {
    if (!part.startsWith("http")) return <span key={index}>{part}</span>;
    const href = part.replace(/[).,]+$/, "");
    const tail = part.slice(href.length);
    return (
      <span key={index}>
        <a href={href} target="_blank" rel="noopener noreferrer">
          {href}
        </a>
        {tail}
      </span>
    );
  });
}

export default async function VideoPage({ params }: { params: Params }) {
  const { id } = await params;
  const videos = getVideos();
  const video = videos.find((item) => item.id === id);
  if (!video) notFound();
  const playlists = readPlaylists();
  const related = video.relatedId ? videos.find((item) => item.id === video.relatedId) : undefined;
  const path = videoPath(video.id);
  const paragraphs = video.description.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean);
  return (
    <main id="content" className="page">
      <JsonLd
        data={[
          videoJsonLd({
            title: video.title,
            description: excerpt(video.description || video.title, 300),
            id: video.id,
            publishAt: video.publishAt,
            path,
          }),
          breadcrumbJsonLd([
            { name: "The Anastasian Church", path: "/" },
            { name: "Videos", path: "/videos" },
            { name: video.title, path },
          ]),
        ]}
      />
      <Breadcrumbs
        items={[
          { href: "/", label: "The Anastasian Church" },
          { href: "/videos", label: "Videos" },
          { label: video.title },
        ]}
      />
      <h1>{video.title}</h1>
      <p className="muted">{formatPublished(video.publishAt)}</p>
      <LiteYouTube id={video.id} title={video.title} short={video.isShort} />
      <p>
        <a href={video.url} target="_blank" rel="noopener noreferrer">
          On YouTube
        </a>
      </p>
      {video.playlists.length > 0 ? (
        <p>
          {video.playlists.map((title, index) => {
            const playlist = playlists.find((item) => item.title === title);
            return (
              <span key={title}>
                {index > 0 ? " · " : null}
                {playlist ? <a href={`/videos/playlist/${playlist.slug}`}>{title}</a> : title}
              </span>
            );
          })}
        </p>
      ) : null}
      {paragraphs.map((paragraph, index) => (
        <p key={index}>{linkify(paragraph)}</p>
      ))}
      {related ? (
        <p>
          <a href={videoPath(related.id)}>{related.title}</a>
        </p>
      ) : null}
      <ShareMenu title={video.title} path={path} text={excerpt(video.description || video.title, 180)} image={`/og/video/${video.id}`} />
    </main>
  );
}
