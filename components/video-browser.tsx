"use client";

import { useMemo, useState } from "react";
import { formatPublished } from "@/lib/text";

export type VideoCardData = {
  id: string;
  title: string;
  publishAt: string;
  playlists: string[];
  topicTags: string[];
  tags: string[];
  isShort: boolean;
};

type PlaylistLink = { title: string; slug: string; youtubeUrl: string };

export function VideoBrowser({ videos, playlists }: { videos: VideoCardData[]; playlists: PlaylistLink[] }) {
  const [query, setQuery] = useState("");
  const [playlist, setPlaylist] = useState("");
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return videos.filter((video) => {
      if (playlist && !video.playlists.includes(playlist)) return false;
      if (!q) return true;
      const hay = [video.title, ...video.playlists, ...video.topicTags, ...video.tags].join("\n").toLowerCase();
      return hay.includes(q);
    });
  }, [videos, query, playlist]);

  const recent = [...videos].sort((a, b) => Date.parse(b.publishAt) - Date.parse(a.publishAt)).slice(0, 6);

  return (
    <div>
      <form className="filter-bar" onSubmit={(event) => event.preventDefault()}>
        <label>
          Search videos
          <input value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <label>
          Playlist
          <select value={playlist} onChange={(event) => setPlaylist(event.target.value)}>
            <option value="">All</option>
            {playlists.map((item) => (
              <option key={item.slug} value={item.title}>
                {item.title}
              </option>
            ))}
          </select>
        </label>
      </form>
      {filtered.length === 0 ? <p>Nothing matches.</p> : null}
      {!query && !playlist ? (
        <>
          <section className="group">
            <h2>Recent</h2>
            <VideoGrid videos={recent} />
          </section>
          {playlists.map((item) => {
            const inList = videos
              .filter((video) => video.playlists.includes(item.title))
              .sort((a, b) => Date.parse(a.publishAt) - Date.parse(b.publishAt));
            if (inList.length === 0) return null;
            return (
              <section className="group" key={item.slug}>
                <h2>
                  <a href={`/videos/playlist/${item.slug}`}>{item.title}</a>
                </h2>
                <p>
                  <a href={item.youtubeUrl} target="_blank" rel="noopener noreferrer">
                    On YouTube
                  </a>
                </p>
                <VideoGrid videos={inList} />
              </section>
            );
          })}
        </>
      ) : (
        <VideoGrid videos={filtered} />
      )}
    </div>
  );
}

function VideoGrid({ videos }: { videos: VideoCardData[] }) {
  return (
    <div className="video-grid">
      {videos.map((video) => (
        <article className="video-card" key={video.id}>
          <a href={`/videos/${video.id}`}>
            <span className="thumb-wrap">
              <img src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`} alt="" width={480} height={360} />
              <span className="play-badge">{video.isShort ? "Short" : "Play"}</span>
            </span>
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
  );
}
