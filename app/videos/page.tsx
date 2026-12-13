import { Breadcrumbs } from "@/components/breadcrumbs";
import { ShareMenu } from "@/components/share-menu";
import { VideoBrowser } from "@/components/video-browser";
import { getVideos } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { CHANNEL, readPlaylists } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Videos",
  description: "Videos from the Anastasian Church channel",
  path: "/videos",
  image: "/og/page/videos",
});

export default function VideosPage() {
  const videos = getVideos().map((video) => ({
    id: video.id,
    title: video.title,
    publishAt: video.publishAt,
    playlists: video.playlists,
    topicTags: video.topicTags,
    tags: video.tags,
    isShort: video.isShort,
  }));
  const playlists = readPlaylists();
  return (
    <main id="content" className="page">
      <Breadcrumbs items={[{ href: "/", label: "The Anastasian Church" }, { label: "Videos" }]} />
      <h1>Videos</h1>
      <p>
        <a href={CHANNEL.url} target="_blank" rel="noopener noreferrer">
          YouTube {CHANNEL.handle}
        </a>
      </p>
      <ShareMenu title="Videos" path="/videos" image="/og/page/videos" />
      <VideoBrowser videos={videos} playlists={playlists} />
    </main>
  );
}
