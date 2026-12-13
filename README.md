# The Anastasian Church

Official website for The Anastasian Church. The Book of Anastasis is read from files in this repository. Pages are statically generated. The site builds and runs with no database.

## Run

```bash
npm install
npm test
npm run build
npm start
```

For local development, sync once, then start the dev server:

```bash
npm run sync
npm run dev
```

Canonical URLs, Open Graph images, the sitemap, and IndexNow use `NEXT_PUBLIC_SITE_URL` (see `.env.example`). If it is unset, the build uses `https://anastasian.vercel.app`.

## Update the scripture or the videos

1. Replace `content/book-of-anastasis.md` with the scripture file, or pass another markdown path: `npm run sync -- path/to/source.md`. Replace `content/youtube-videos.json` when the video list changes.
2. Run `npm run sync` (also runs automatically before `npm run build`).
3. Commit and push. A Vercel build regenerates the site.

Sync writes the scripture back to `content/book-of-anastasis.md`. It removes HTML comments, any title-page line marked `{.tp-ed}`, and everything from the commentary, bibliography, or editorial notes onward. It deletes a changelog file if one was dropped into the repo. The same parse runs whether those parts are present or already gone. The site keeps the books, Closing Teachings, the Nine Questions, the glossary, and the front pages.

`npm run sync` parses the scripture, keeps only videos whose `publish_at` is already in the past, and writes:

- `content/generated/corpus.json`
- `content/generated/videos.json`
- `content/generated/search-index.json`
- `public/search-index.json`

Scheduled videos stay out of the site until a build that runs after their `publish_at`.

YouTube titles are cached in `content/youtube-titles.json`. The sync prefers a title from oEmbed, then the channel RSS feed (`https://www.youtube.com/feeds/videos.xml?channel_id=UC1ewxVsAFCWOazreNsoL0yw`), then the title in the JSON file. Refresh them with:

```bash
YOUTUBE_REFRESH=1 npm run sync
```

Verse ids are permanent. The parser addresses them as `/book/1/chapter/3#3:25a` on the chapter page and `/book/1/chapter/3/verse/3.25a` for the verse page (the colon is a dot in the path). Book IV uses `prologue`, `1`–`33`, and `epilogue`. Closing Teachings use `/book/closing`.

## The book: cover and Amazon links

Edit `content/book-links.json`:

```json
{
  "paperbackUrl": "https://www.amazon.com/dp/B0HVYMYVH5",
  "kindleUrl": "https://www.amazon.com/dp/B0HVYHSS5W",
  "driveUrl": "https://drive.google.com/file/d/10x8xdMRJffwnEavdHpGZd03CmqdXlaxl/view?usp=drivesdk"
}
```

- A set `paperbackUrl` or `kindleUrl` shows **Paperback** or **Kindle** and opens that page in a new tab with `rel="noopener noreferrer"`. A null URL stays a disabled button. No prices are shown.
- `driveUrl` is the “Read The Book of Anastasis” link.

The cover image used by every banner is the single file `public/images/book-cover.jpg`. Replace that file to swap the cover. Keep the same path.

Banners appear on the home page, the top of the book index, the end of each chapter, the footer, and `/get-the-book`. Book and Product structured data includes an offer only when the matching URL is set.

## Supabase

The project is not created yet. `supabase/migrations/20261208160000_initial.sql` is the schema: books, chapters, verses, front sections, glossary, appendix, playlists, and videos. Row Level Security is on. `anon` and `authenticated` may only read. There is no public write policy.

The website does not connect to Supabase. To copy the parsed content into a project later:

```bash
SUPABASE_URL=https://YOUR_PROJECT.supabase.co \
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY \
npm run seed
```

If either variable is missing, the seed exits without doing anything. The service role key bypasses RLS. Do not put it in `NEXT_PUBLIC_` or in client code.

## IndexNow

After the site is deployed with `INDEXNOW_KEY` set at build time, the key file is `https://YOUR_DOMAIN/<INDEXNOW_KEY>.txt`. Then:

```bash
NEXT_PUBLIC_SITE_URL=https://YOUR_DOMAIN INDEXNOW_KEY=YOUR_KEY npm run indexnow
```

That reads the live sitemap and posts it to Bing and Yandex.

Topics are glossary entries and chapter titles only.
