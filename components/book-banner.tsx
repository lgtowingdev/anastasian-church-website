import { readBookLinks } from "@/lib/site";

export function BookBanner() {
  const links = readBookLinks();
  return (
    <aside className="book-strip" aria-label="The Book of Anastasis">
      <img src="/images/book-cover.jpg" alt="" width={480} height={768} />
      <p className="book-strip-title">
        <span className="book-strip-long">The Book of Anastasis, in paperback and Kindle</span>
        <span className="book-strip-short">The Book of Anastasis</span>
      </p>
      <div className="book-strip-actions">
        <FormatLink label="Paperback" href={links.paperbackUrl} />
        <FormatLink label="Kindle" href={links.kindleUrl} />
      </div>
    </aside>
  );
}

function FormatLink({ label, href }: { label: string; href: string | null }) {
  if (href) {
    return (
      <a className="book-strip-btn" href={href} target="_blank" rel="noopener noreferrer">
        {label}
      </a>
    );
  }
  return (
    <button type="button" className="book-strip-btn is-waiting" disabled aria-label={`${label}, coming soon`} title="Coming soon">
      {label}
    </button>
  );
}
