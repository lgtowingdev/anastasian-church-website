export type RawVideo = {
  id: string;
  kind?: string;
  episode?: number;
  title: string;
  description?: string;
  tags?: string[];
  topic_tags?: string[];
  publish_at: string;
  playlists?: string[];
  related_video_id?: string;
  url: string;
};

export function isPublicAt(publishAt: string, now: number): boolean {
  const time = Date.parse(publishAt);
  return Number.isFinite(time) && time <= now;
}

export function isShort(video: { kind?: string; url?: string }): boolean {
  const kind = video.kind ?? "";
  const url = video.url ?? "";
  return kind.includes("short") || url.includes("/shorts/");
}

export function decodeXml(value: string): string {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}

export function titlesFromRss(xml: string): Map<string, string> {
  const titles = new Map<string, string>();
  for (const entry of xml.split("<entry>").slice(1)) {
    const id = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1];
    const title =
      entry.match(/<media:title>([^<]+)<\/media:title>/)?.[1] ??
      entry.match(/<title>([^<]+)<\/title>/)?.[1];
    if (id && title) titles.set(id, decodeXml(title).trim());
  }
  return titles;
}
