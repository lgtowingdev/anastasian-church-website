import { readBookLinks } from "@/lib/site";

export function BookBanner() {
  const links = readBookLinks();
  return (
    <aside className="book-strip" aria-label="The Book of Anastasis">
      <img src="/images/book-cover.jpg" alt="" width={35} height={56} />
      <p>The Book of Anastasis, in paperback and Kindle</p>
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
      <a className="btn book-strip-btn" href={href} target="_blank" rel="noopener noreferrer" aria-label={`${label}, Buy on Amazon`}>
        {label}
      </a>
    );
  }
  return (
    <button type="button" className="btn book-strip-btn" disabled aria-label={`${label}, coming soon`} title="Coming soon">
      Coming soon
    </button>
  );
}
