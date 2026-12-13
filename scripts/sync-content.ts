import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { parseScripture } from "../lib/parse-scripture";
import { sanitizeScripture } from "../lib/sanitize-scripture";
import { buildSearchDocs } from "../lib/search-docs";
import { CHANNEL } from "../lib/site";
import { isPublicAt, isShort, titlesFromRss, type RawVideo } from "../lib/videos";
import type { Video } from "../lib/types";

const root = process.cwd();
const refresh = process.env.YOUTUBE_REFRESH === "1" || process.argv.includes("--refresh");

type TitleCache = Record<string, { title: string; source: "oembed" | "rss" }>;

async function mapPool<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const index = next;
      next += 1;
      out[index] = await fn(items[index]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => worker()));
  return out;
}

async function fetchText(url: string, ms = 12000): Promise<string | null> {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(ms) });
    if (!response.ok) return null;
    return await response.text();
  } catch {
    return null;
  }
}

async function oembedTitle(id: string): Promise<string | null> {
  const endpoint = `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}&format=json`;
  const text = await fetchText(endpoint, 8000);
  if (!text) return null;
  try {
    const data = JSON.parse(text) as { title?: string };
    return data.title?.trim() || null;
  } catch {
    return null;
  }
}

function removeChangelogs(dir: string) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".git" || name === ".next") continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      removeChangelogs(path);
      continue;
    }
    if (/changelog/i.test(name)) unlinkSync(path);
  }
}

function prepareScripture(): string {
  const canonical = join(root, "content/book-of-anastasis.md");
  const arg = process.argv.slice(2).find((item) => item.endsWith(".md"));
  const source = arg ? resolve(root, arg) : canonical;
  const cleaned = sanitizeScripture(readFileSync(source, "utf8"));
  writeFileSync(canonical, cleaned);
  const sourceRelative = relative(root, source);
  if (source !== canonical && sourceRelative && !sourceRelative.startsWith(`..${sep}`) && !sourceRelative.startsWith("..")) {
    unlinkSync(source);
  }
  removeChangelogs(root);
  return cleaned;
}

async function main() {
  const markdown = prepareScripture();
  const corpus = parseScripture(markdown);
  const raw = JSON.parse(readFileSync(join(root, "content/youtube-videos.json"), "utf8")) as {
    videos: RawVideo[];
  };
  const now = Date.now();
  const publicRaw = raw.videos.filter((video) => isPublicAt(video.publish_at, now));

  const cachePath = join(root, "content/youtube-titles.json");
  const cache: TitleCache = existsSync(cachePath)
    ? (JSON.parse(readFileSync(cachePath, "utf8")) as TitleCache)
    : {};

  let rssTitles = new Map<string, string>();
  const needNetwork = refresh || publicRaw.some((video) => !cache[video.id]?.title);
  if (needNetwork) {
    const rss = await fetchText(CHANNEL.rss);
    if (rss) rssTitles = titlesFromRss(rss);
    const missing = publicRaw.filter((video) => refresh || !cache[video.id]?.title);
    await mapPool(missing, 6, async (video) => {
      const fromOembed = await oembedTitle(video.id);
      if (fromOembed) {
        cache[video.id] = { title: fromOembed, source: "oembed" };
        return;
      }
      const fromRss = rssTitles.get(video.id);
      if (fromRss) cache[video.id] = { title: fromRss, source: "rss" };
    });
    writeFileSync(cachePath, `${JSON.stringify(cache, null, 2)}\n`);
  }

  const videos: Video[] = publicRaw
    .map((video) => {
      const cached = cache[video.id];
      const rssTitle = rssTitles.get(video.id);
      const title = cached?.title || rssTitle || video.title;
      const titleSource = cached?.source || (rssTitle ? "rss" : "json");
      return {
        id: video.id,
        title,
        jsonTitle: video.title,
        titleSource,
        description: video.description ?? "",
        url: video.url,
        publishAt: video.publish_at,
        kind: video.kind ?? "video",
        isShort: isShort(video),
        episode: typeof video.episode === "number" ? video.episode : null,
        relatedId: video.related_video_id ?? null,
        playlists: video.playlists ?? [],
        topicTags: video.topic_tags ?? [],
        tags: video.tags ?? [],
      } satisfies Video;
    })
    .sort((a, b) => Date.parse(b.publishAt) - Date.parse(a.publishAt));

  const docs = buildSearchDocs(corpus, videos);
  const generated = join(root, "content/generated");
  mkdirSync(generated, { recursive: true });
  mkdirSync(join(root, "public"), { recursive: true });
  writeFileSync(join(generated, "corpus.json"), JSON.stringify(corpus));
  writeFileSync(join(generated, "videos.json"), JSON.stringify(videos));
  writeFileSync(join(generated, "search-index.json"), JSON.stringify(docs));
  writeFileSync(join(root, "public/search-index.json"), JSON.stringify(docs));

  const key = process.env.INDEXNOW_KEY?.trim();
  if (key && /^[a-zA-Z0-9-]{8,128}$/.test(key)) {
    writeFileSync(join(root, "public", `${key}.txt`), key);
  }

  const verseCount = corpus.books.reduce(
    (sum, book) => sum + book.chapters.reduce((inner, chapter) => inner + chapter.verses.length, 0),
    0,
  );
  console.log(
    `Parsed ${verseCount} verses, ${corpus.glossary.entries.length} glossary entries, ${videos.length} public videos (${raw.videos.length - videos.length} scheduled).`,
  );
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
