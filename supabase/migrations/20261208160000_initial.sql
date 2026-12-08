-- Optional mirror of the site content. The repository files are the source of truth.
-- The public website does not read these tables. scripts/seed-supabase.ts fills them
-- when SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set.
-- Verse ids are permanent: new verses are appended or lettered, never renumbered.

create table public.books (
  slug text primary key,
  roman text not null,
  label text not null,
  title text not null,
  heading text not null,
  subtitle text not null default '',
  sort_order integer not null
);

create table public.chapters (
  id text primary key,
  book_slug text not null references public.books (slug) on delete cascade,
  slug text not null,
  heading text not null,
  kind text not null,
  number integer,
  sort_order integer not null,
  unique (book_slug, slug)
);

create table public.verses (
  id text primary key,
  book_slug text not null,
  chapter_id text not null references public.chapters (id) on delete cascade,
  verse_id text not null,
  body text not null,
  show_sign boolean not null default false,
  sort_order integer not null,
  unique (chapter_id, verse_id)
);

create table public.front_sections (
  slug text primary key,
  title text not null,
  body text not null,
  sort_order integer not null
);

create table public.glossary_entries (
  slug text primary key,
  term text not null,
  body text not null,
  sort_order integer not null
);

create table public.appendix (
  id integer primary key check (id = 1),
  title text not null,
  intro text not null
);

create table public.appendix_items (
  number integer primary key,
  title text not null,
  body text not null
);

create table public.playlists (
  slug text primary key,
  title text not null,
  youtube_id text,
  youtube_url text,
  sort_order integer not null
);

create table public.videos (
  id text primary key,
  title text not null,
  json_title text not null,
  description text not null default '',
  url text not null,
  publish_at timestamptz not null,
  kind text not null,
  is_short boolean not null default false,
  episode integer,
  related_video_id text,
  playlists text[] not null default '{}',
  topic_tags text[] not null default '{}',
  tags text[] not null default '{}'
);

create index verses_book_idx on public.verses (book_slug);
create index verses_verse_id_idx on public.verses (verse_id);
create index videos_publish_idx on public.videos (publish_at desc);

comment on table public.verses is
  'Scripture verses. Source of truth is content/book-of-anastasis.md. verse_id is permanent within its chapter.';

alter table public.books enable row level security;
alter table public.chapters enable row level security;
alter table public.verses enable row level security;
alter table public.front_sections enable row level security;
alter table public.glossary_entries enable row level security;
alter table public.appendix enable row level security;
alter table public.appendix_items enable row level security;
alter table public.playlists enable row level security;
alter table public.videos enable row level security;

create policy books_public_read on public.books for select to anon, authenticated using (true);
create policy chapters_public_read on public.chapters for select to anon, authenticated using (true);
create policy verses_public_read on public.verses for select to anon, authenticated using (true);
create policy front_sections_public_read on public.front_sections for select to anon, authenticated using (true);
create policy glossary_entries_public_read on public.glossary_entries for select to anon, authenticated using (true);
create policy appendix_public_read on public.appendix for select to anon, authenticated using (true);
create policy appendix_items_public_read on public.appendix_items for select to anon, authenticated using (true);
create policy playlists_public_read on public.playlists for select to anon, authenticated using (true);
create policy videos_public_read on public.videos for select to anon, authenticated using (true);

grant select on public.books to anon, authenticated;
grant select on public.chapters to anon, authenticated;
grant select on public.verses to anon, authenticated;
grant select on public.front_sections to anon, authenticated;
grant select on public.glossary_entries to anon, authenticated;
grant select on public.appendix to anon, authenticated;
grant select on public.appendix_items to anon, authenticated;
grant select on public.playlists to anon, authenticated;
grant select on public.videos to anon, authenticated;
