import Image from "next/image";
import { readBookLinks } from "@/lib/site";

export function BookBanner({ variant = "feature" }: { variant?: "feature" | "quiet" | "footer" }) {
  const links = readBookLinks();
  return (
    <aside className={`book-banner book-banner-${variant}`} aria-label="The Book of Anastasis">
      {variant !== "footer" ? (
        <Image
          src="/images/book-cover.jpg"
          alt="The Book of Anastasis"
          width={1000}
          height={1600}
        />
      ) : null}
      <div>
        <p className="banner-title">The Book of Anastasis</p>
        {variant === "feature" ? <p className="muted">Paperback and Kindle</p> : null}
        <div className="banner-actions">
          <FormatLink id={`${variant}-paperback`} label="Paperback" href={links.paperbackUrl} />
          <FormatLink id={`${variant}-kindle`} label="Kindle" href={links.kindleUrl} />
        </div>
        {variant !== "quiet" ? (
          <p>
            <a href={links.driveUrl} target="_blank" rel="noopener noreferrer">
              Read The Book of Anastasis
            </a>
          </p>
        ) : null}
      </div>
    </aside>
  );
}

function FormatLink({ id, label, href }: { id: string; label: string; href: string | null }) {
  return (
    <div className="format">
      <span id={id}>{label}</span>
      {href ? (
        <a className="btn" href={href} target="_blank" rel="noopener noreferrer" aria-describedby={id}>
          Buy on Amazon
        </a>
      ) : (
        <button type="button" className="btn" disabled aria-describedby={id}>
          Coming soon
        </button>
      )}
    </div>
  );
}
