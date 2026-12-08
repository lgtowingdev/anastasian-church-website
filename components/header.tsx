import { Sign } from "./sign";
import { ThemeToggle } from "./theme-toggle";

const links = [
  { href: "/book", label: "Read" },
  { href: "/videos", label: "Videos" },
  { href: "/search", label: "Search" },
  { href: "/topics", label: "Topics" },
  { href: "/about", label: "About" },
];

export function Header() {
  return (
    <header className="site-header">
      <a className="brand" href="/">
        <Sign />
        <span>The Anastasian Church</span>
      </a>
      <nav className="desktop-nav" aria-label="Primary">
        {links.map((link) => (
          <a key={link.href} href={link.href}>
            {link.label}
          </a>
        ))}
      </nav>
      <details className="nav-toggle">
        <summary aria-label="Menu">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </summary>
        <nav className="nav-links" aria-label="Primary">
          {links.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
      </details>
      <ThemeToggle />
    </header>
  );
}
