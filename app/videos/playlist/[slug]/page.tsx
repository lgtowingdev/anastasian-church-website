import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ShareMenu } from "@/components/share-menu";
import { getVideos } from "@/lib/content";
import { playlistPath } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { readPlaylists } from "@/lib/site";
import { formatPublished } from "@/lib/text";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return readPlaylists().map((playlist) => ({ slug: playlist.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Params }) {
  const { slug } = await params;
  const playlist = readPlaylists().find((item) => item.slug === slug);
  if (!playlist) return {};
  return pageMetadata({
    title: playlist.title,
    description: playlist.title,
    path: playlistPath(playlist.slug),
    image: `/og/page/playlist-${playlist.slug}`,
  });
}

export default async function PlaylistPage({ params }: { params: Params }) {
  const { slug } = await params;
  const playlist = readPlaylists().find((item) => item.slug === slug);
  if (!playlist) notFound();
  const videos = getVideos()
    .filter((video) => video.playlists.includes(playlist.title))
    .sort((a, b) => Date.parse(a.publishAt) - Date.parse(b.publishAt));
  const path = playlistPath(playlist.slug);
  return (
    <main id="content" className="page">
      <Breadcrumbs
        items={[
          { href: "/", label: "The Anastasian Church" },
          { href: "/videos", label: "Videos" },
          { label: playlist.title },
        ]}
      />
      <h1>{playlist.title}</h1>
      <p>
        <a href={playlist.youtubeUrl} target="_blank" rel="noopener noreferrer">
          On YouTube
        </a>
      </p>
      <ShareMenu title={playlist.title} path={path} image={`/og/page/playlist-${playlist.slug}`} />
      <div className="video-grid">
        {videos.map((video) => (
          <article className="video-card" key={video.id}>
            <a href={`/videos/${video.id}`}>
              <img src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`} alt="" width={480} height={360} />
              <span className="pad">
                <strong>{video.title}</strong>
                <span className="muted" style={{ display: "block" }}>
                  {formatPublished(video.publishAt)}
                </span>
              </span>
            </a>
          </article>
        ))}
      </div>
    </main>
  );
}
