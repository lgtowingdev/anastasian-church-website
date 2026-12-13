import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { BookLinks, Playlist } from "./types";

export const CHANNEL = {
  title: "Anastasian Church",
  handle: "@AnastasianChurch",
  id: "UC1ewxVsAFCWOazreNsoL0yw",
  url: "https://www.youtube.com/@AnastasianChurch",
  rss: "https://www.youtube.com/feeds/videos.xml?channel_id=UC1ewxVsAFCWOazreNsoL0yw",
} as const;

export const DRIVE_URL_DEFAULT =
  "https://drive.google.com/file/d/10x8xdMRJffwnEavdHpGZd03CmqdXlaxl/view?usp=drivesdk";

export const DEFAULT_SITE_URL = "https://anastasian.vercel.app";

export function siteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL;
  return raw.replace(/\/$/, "");
}

export function absoluteUrl(path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

export function readBookLinks(): BookLinks {
  const raw = JSON.parse(readFileSync(join(process.cwd(), "content/book-links.json"), "utf8")) as {
    paperbackUrl?: unknown;
    kindleUrl?: unknown;
    driveUrl?: unknown;
  };
  return {
    paperbackUrl: typeof raw.paperbackUrl === "string" && raw.paperbackUrl ? raw.paperbackUrl : null,
    kindleUrl: typeof raw.kindleUrl === "string" && raw.kindleUrl ? raw.kindleUrl : null,
    driveUrl: typeof raw.driveUrl === "string" && raw.driveUrl ? raw.driveUrl : DRIVE_URL_DEFAULT,
  };
}

export function readPlaylists(): Playlist[] {
  const raw = JSON.parse(readFileSync(join(process.cwd(), "content/playlists.json"), "utf8")) as Playlist[];
  return raw;
}
