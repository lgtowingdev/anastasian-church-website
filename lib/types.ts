export type ChapterKind = "chapter" | "prologue" | "step" | "epilogue";

export type Verse = {
  id: string;
  text: string;
  showSign?: boolean;
};

export type Chapter = {
  slug: string;
  heading: string;
  kind: ChapterKind;
  number: number | null;
  verses: Verse[];
};

export type Book = {
  slug: string;
  roman: string;
  label: string;
  title: string;
  heading: string;
  subtitle: string;
  chapters: Chapter[];
};

export type FrontSection = {
  slug: string;
  title: string;
  body: string;
};

export type AppendixItem = {
  number: number;
  title: string;
  body: string;
};

export type Appendix = {
  title: string;
  intro: string;
  items: AppendixItem[];
};

export type GlossaryEntry = {
  slug: string;
  term: string;
  body: string;
};

export type Glossary = {
  intro: string;
  entries: GlossaryEntry[];
};

export type Corpus = {
  front: FrontSection[];
  books: Book[];
  appendix: Appendix;
  glossary: Glossary;
};

export type Playlist = {
  title: string;
  slug: string;
  youtubeId: string;
  youtubeUrl: string;
};

export type Video = {
  id: string;
  title: string;
  jsonTitle: string;
  titleSource: "oembed" | "rss" | "json";
  description: string;
  url: string;
  publishAt: string;
  kind: string;
  isShort: boolean;
  episode: number | null;
  relatedId: string | null;
  playlists: string[];
  topicTags: string[];
  tags: string[];
};

export type BookLinks = {
  paperbackUrl: string | null;
  kindleUrl: string | null;
  driveUrl: string;
};

export type SearchDoc = {
  id: string;
  kind: "book" | "chapter" | "verse" | "glossary" | "front" | "appendix" | "video";
  title: string;
  text: string;
  ref: string;
  url: string;
  bookSlug?: string;
  bookRoman?: string;
  bookLabel?: string;
  chapterSlug?: string;
  chapterNumber?: number | null;
  chapterKind?: ChapterKind;
  verseId?: string;
};
