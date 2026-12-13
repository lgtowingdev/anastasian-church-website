import type { MetadataRoute } from "next";
import { getCorpus, getVideos } from "@/lib/content";
import { chapterPath, frontPath, glossaryPath, playlistPath, versePath, videoPath } from "@/lib/paths";
import { absoluteUrl, readPlaylists } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const corpus = getCorpus();
  const videos = getVideos();
  const paths = [
    "/",
    "/book",
    "/book/appendix",
    "/book/glossary",
    "/topics",
    "/search",
    "/videos",
    "/about",
    "/get-the-book",
    ...corpus.front.map((section) => frontPath(section.slug)),
    ...corpus.books.map((book) => `/book/${book.slug}`),
    ...corpus.books.flatMap((book) => book.chapters.map((chapter) => chapterPath(book, chapter))),
    ...corpus.books.flatMap((book) =>
      book.chapters.flatMap((chapter) => chapter.verses.map((verse) => versePath(book, chapter, verse))),
    ),
    ...corpus.glossary.entries.map((entry) => glossaryPath(entry.slug)),
    ...videos.map((video) => videoPath(video.id)),
    ...readPlaylists().map((playlist) => playlistPath(playlist.slug)),
  ];
  return paths.map((path) => ({ url: absoluteUrl(path) }));
}
