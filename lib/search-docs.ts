import { chapterPath, frontPath, glossaryPath, verseLabel, versePath, videoPath } from "./paths";
import { plain } from "./text";
import type { Corpus, SearchDoc, Video } from "./types";

export function buildSearchDocs(corpus: Corpus, videos: Video[]): SearchDoc[] {
  const docs: SearchDoc[] = [];
  for (const section of corpus.front) {
    docs.push({
      id: `front:${section.slug}`,
      kind: "front",
      title: section.title,
      text: plain(section.body),
      ref: "",
      url: frontPath(section.slug),
    });
  }
  for (const book of corpus.books) {
    docs.push({
      id: `book:${book.slug}`,
      kind: "book",
      title: book.slug === "closing" ? book.label : `${book.label} — ${book.title}`,
      text: plain(book.subtitle),
      ref: book.roman,
      url: `/book/${book.slug}`,
      bookSlug: book.slug,
      bookRoman: book.roman,
      bookLabel: book.label,
    });
    for (const chapter of book.chapters) {
      docs.push({
        id: `chapter:${book.slug}/${chapter.slug}`,
        kind: "chapter",
        title: `${book.label} · ${chapter.heading}`,
        text: chapter.heading,
        ref: chapter.heading,
        url: chapterPath(book, chapter),
        bookSlug: book.slug,
        bookRoman: book.roman,
        bookLabel: book.label,
        chapterSlug: chapter.slug,
        chapterNumber: chapter.number,
        chapterKind: chapter.kind,
      });
      for (const verse of chapter.verses) {
        const label = verseLabel(book, verse.id);
        docs.push({
          id: `verse:${book.slug}/${chapter.slug}/${verse.id}`,
          kind: "verse",
          title: label,
          text: plain(verse.text),
          ref: verse.id,
          url: versePath(book, chapter, verse),
          bookSlug: book.slug,
          bookRoman: book.roman,
          bookLabel: book.label,
          chapterSlug: chapter.slug,
          chapterNumber: chapter.number,
          chapterKind: chapter.kind,
          verseId: verse.id,
        });
      }
    }
  }
  docs.push({
    id: "appendix",
    kind: "appendix",
    title: corpus.appendix.title,
    text: plain(`${corpus.appendix.intro}\n${corpus.appendix.items.map((item) => `${item.title} ${item.body}`).join("\n")}`),
    ref: "",
    url: "/book/appendix",
  });
  for (const entry of corpus.glossary.entries) {
    docs.push({
      id: `glossary:${entry.slug}`,
      kind: "glossary",
      title: entry.term,
      text: plain(entry.body),
      ref: entry.term,
      url: glossaryPath(entry.slug),
    });
  }
  for (const video of videos) {
    docs.push({
      id: `video:${video.id}`,
      kind: "video",
      title: video.title,
      text: plain(`${video.title} ${video.playlists.join(" ")} ${video.topicTags.join(" ")} ${video.tags.join(" ")} ${video.description}`),
      ref: "",
      url: videoPath(video.id),
    });
  }
  return docs;
}
