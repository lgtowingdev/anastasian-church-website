/**
 * Optional mirror of the parsed content into Supabase.
 * Exits 0 when SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is unset.
 * The service role key bypasses RLS and must never be exposed to the browser.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Corpus, Playlist, Video } from "../lib/types";

const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

async function upsert(table: string, rows: unknown[], onConflict: string) {
  for (let i = 0; i < rows.length; i += 200) {
    const batch = rows.slice(i, i + 200);
    const response = await fetch(`${url}/rest/v1/${table}?on_conflict=${onConflict}`, {
      method: "POST",
      headers: {
        apikey: key as string,
        authorization: `Bearer ${key}`,
        "content-type": "application/json",
        prefer: "resolution=merge-duplicates",
      },
      body: JSON.stringify(batch),
    });
    if (!response.ok) {
      const detail = await response.text();
      throw new Error(`${table} ${response.status}: ${detail.slice(0, 400)}`);
    }
  }
}

async function main() {
  if (!url || !key) {
    console.log("SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is unset. Skipping the seed.");
    return;
  }
  const root = process.cwd();
  const corpus = JSON.parse(readFileSync(join(root, "content/generated/corpus.json"), "utf8")) as Corpus;
  const videos = JSON.parse(readFileSync(join(root, "content/generated/videos.json"), "utf8")) as Video[];
  const playlists = JSON.parse(readFileSync(join(root, "content/playlists.json"), "utf8")) as Playlist[];

  await upsert(
    "books",
    corpus.books.map((book, sort_order) => ({
      slug: book.slug,
      roman: book.roman,
      label: book.label,
      title: book.title,
      heading: book.heading,
      subtitle: book.subtitle,
      sort_order,
    })),
    "slug",
  );

  const chapters = corpus.books.flatMap((book) =>
    book.chapters.map((chapter, sort_order) => ({
      id: `${book.slug}/${chapter.slug}`,
      book_slug: book.slug,
      slug: chapter.slug,
      heading: chapter.heading,
      kind: chapter.kind,
      number: chapter.number,
      sort_order,
    })),
  );
  await upsert("chapters", chapters, "id");

  const verses = corpus.books.flatMap((book) =>
    book.chapters.flatMap((chapter) =>
      chapter.verses.map((verse, sort_order) => ({
        id: `${book.slug}/${chapter.slug}/${verse.id}`,
        book_slug: book.slug,
        chapter_id: `${book.slug}/${chapter.slug}`,
        verse_id: verse.id,
        body: verse.text,
        show_sign: Boolean(verse.showSign),
        sort_order,
      })),
    ),
  );
  await upsert("verses", verses, "id");

  await upsert(
    "front_sections",
    corpus.front.map((section, sort_order) => ({ ...section, sort_order })),
    "slug",
  );
  await upsert(
    "glossary_entries",
    corpus.glossary.entries.map((entry, sort_order) => ({ ...entry, sort_order })),
    "slug",
  );
  await upsert(
    "appendix",
    [{ id: 1, title: corpus.appendix.title, intro: corpus.appendix.intro }],
    "id",
  );
  await upsert("appendix_items", corpus.appendix.items, "number");
  await upsert(
    "playlists",
    playlists.map((playlist, sort_order) => ({
      slug: playlist.slug,
      title: playlist.title,
      youtube_id: playlist.youtubeId,
      youtube_url: playlist.youtubeUrl,
      sort_order,
    })),
    "slug",
  );
  await upsert(
    "videos",
    videos.map((video) => ({
      id: video.id,
      title: video.title,
      json_title: video.jsonTitle,
      description: video.description,
      url: video.url,
      publish_at: video.publishAt,
      kind: video.kind,
      is_short: video.isShort,
      episode: video.episode,
      related_video_id: video.relatedId,
      playlists: video.playlists,
      topic_tags: video.topicTags,
      tags: video.tags,
    })),
    "id",
  );
  console.log(`Seeded ${verses.length} verses and ${videos.length} videos.`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
