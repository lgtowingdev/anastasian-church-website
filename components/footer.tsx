import { BookBanner } from "./book-banner";
import { CHANNEL, readBookLinks } from "@/lib/site";

export function Footer() {
  const links = readBookLinks();
  return (
    <footer className="site-footer">
      <p>
        <a href="/">The Anastasian Church</a>
      </p>
      <p>
        <a href={links.driveUrl} target="_blank" rel="noopener noreferrer">
          Read The Book of Anastasis
        </a>
        {" · "}
        <a href="/get-the-book">Paperback and Kindle</a>
        {" · "}
        <a href={CHANNEL.url} target="_blank" rel="noopener noreferrer">
          YouTube {CHANNEL.handle}
        </a>
      </p>
      <BookBanner variant="footer" />
      <p className="motto">We restore. We prepare. We rise.</p>
    </footer>
  );
}
