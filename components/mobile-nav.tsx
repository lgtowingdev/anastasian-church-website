"use client";

import { createContext, useContext, useState } from "react";
import type { ReadingStop } from "@/lib/reading";

type Ends = { prev: ReadingStop | null; next: ReadingStop | null };

const EndsContext = createContext<(ends: Ends | null) => void>(() => undefined);

export function useReaderEnds() {
  return useContext(EndsContext);
}

const tabs = [
  { href: "/", label: "Home" },
  { href: "/book", label: "Read" },
  { href: "/search", label: "Search" },
  { href: "/videos", label: "Videos" },
];

export function MobileNavProvider({ children }: { children: React.ReactNode }) {
  const [ends, setEnds] = useState<Ends | null>(null);
  return (
    <EndsContext.Provider value={setEnds}>
      {children}
      <nav className="tab-bar" aria-label="Primary">
        {ends?.prev ? (
          <a className="tab-arrow" href={ends.prev.href} aria-label={`Previous: ${ends.prev.title}`} title={ends.prev.title} rel="prev">
            ‹
          </a>
        ) : null}
        {tabs.map((tab) => (
          <a key={tab.href} href={tab.href}>
            {tab.label}
          </a>
        ))}
        {ends?.next ? (
          <a className="tab-arrow" href={ends.next.href} aria-label={`Next: ${ends.next.title}`} title={ends.next.title} rel="next">
            ›
          </a>
        ) : null}
      </nav>
    </EndsContext.Provider>
  );
}
