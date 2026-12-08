const tabs = [
  { href: "/", label: "Home" },
  { href: "/book", label: "Read" },
  { href: "/search", label: "Search" },
  { href: "/videos", label: "Videos" },
];

export function TabBar() {
  return (
    <nav className="tab-bar" aria-label="Primary">
      {tabs.map((tab) => (
        <a key={tab.href} href={tab.href}>
          {tab.label}
        </a>
      ))}
    </nav>
  );
}
