"use client";

import { useEffect, useRef, useState } from "react";
import { ShareMenu } from "./share-menu";
import type { PickerBook, ReadingStop } from "@/lib/reading";

type Props = {
  path: string;
  barLabel: string;
  books: PickerBook[];
  prev: ReadingStop | null;
  next: ReadingStop | null;
  children: React.ReactNode;
};

export function ReaderShell({ path, barLabel, books, prev, next, children }: Props) {
  const column = useRef<HTMLDivElement>(null);
  const [openBook, setOpenBook] = useState<string | null>(null);
  const [picker, setPicker] = useState(false);
  const [settings, setSettings] = useState(false);
  const [size, setSize] = useState(20);
  const [font, setFont] = useState<"serif" | "sans">("serif");
  const [selected, setSelected] = useState<{ id: string; path: string; title: string; text: string } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem("anastasis-last", JSON.stringify({ href: path, label: barLabel }));
    } catch {
      /* storage may be blocked */
    }
  }, [path, barLabel]);

  useEffect(() => {
    const root = document.documentElement;
    const raw = root.style.getPropertyValue("--reader-size");
    const storedFont = root.getAttribute("data-reader-font");
    if (raw.endsWith("px")) setSize(Number(raw.replace("px", "")) || 20);
    if (storedFont === "sans" || storedFont === "serif") setFont(storedFont);
  }, []);

  useEffect(() => {
    const el = column.current;
    if (!el) return;
    let startX = 0;
    let startY = 0;
    function onStart(event: TouchEvent) {
      startX = event.touches[0].clientX;
      startY = event.touches[0].clientY;
    }
    function onEnd(event: TouchEvent) {
      if (picker) return;
      const dx = event.changedTouches[0].clientX - startX;
      const dy = event.changedTouches[0].clientY - startY;
      if (Math.abs(dx) < 72 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
      const target = dx < 0 ? next?.href : prev?.href;
      if (target) window.location.assign(target);
    }
    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchend", onEnd);
    };
  }, [next, prev, picker]);

  useEffect(() => {
    const root = column.current;
    if (!root) return;
    root.querySelectorAll<HTMLElement>(".verse-inline").forEach((el) => {
      el.classList.toggle("is-selected", el.dataset.verse === selected?.id);
    });
  }, [selected]);

  function apply(nextSize: number, nextFont: "serif" | "sans") {
    const sizeValue = Math.min(32, Math.max(16, nextSize));
    setSize(sizeValue);
    setFont(nextFont);
    document.documentElement.style.setProperty("--reader-size", `${sizeValue}px`);
    document.documentElement.setAttribute("data-reader-font", nextFont);
    try {
      localStorage.setItem("reader-settings", JSON.stringify({ size: sizeValue, font: nextFont }));
    } catch {
      /* ignore */
    }
  }

  function onVerseClick(event: React.MouseEvent) {
    const verse = (event.target as HTMLElement).closest<HTMLElement>(".verse-inline");
    if (!verse) return;
    if ((event.target as HTMLElement).closest("a.verse-sup")) return;
    setSelected({
      id: verse.dataset.verse || "",
      path: verse.dataset.path || "",
      title: verse.dataset.title || "",
      text: verse.dataset.text || "",
    });
  }

  async function copyVerse() {
    if (!selected) return;
    const value = `${selected.title}\n${selected.text}`;
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const input = document.createElement("textarea");
      input.value = value;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      input.remove();
    }
  }

  const activeBook = books.find((book) => book.slug === openBook);

  return (
    <div className="reader-shell">
      <div className="reader-bar">
        <Arrow href={prev?.href} label={prev ? `Previous: ${prev.title}` : "Previous"} disabled={!prev} direction="prev" />
        <button type="button" className="reader-where" onClick={() => { setPicker(true); setOpenBook(null); }}>
          {barLabel}
        </button>
        <Arrow href={next?.href} label={next ? `Next: ${next.title}` : "Next"} disabled={!next} direction="next" />
        <button type="button" className="reader-aa" aria-label="Text size" onClick={() => setSettings((open) => !open)}>
          Aa
        </button>
      </div>
      {settings ? (
        <div className="reader-settings" role="dialog" aria-label="Text">
          <button type="button" aria-label="Smaller text" onClick={() => apply(size - 2, font)}>
            A−
          </button>
          <button type="button" aria-label="Larger text" onClick={() => apply(size + 2, font)}>
            A+
          </button>
          <button type="button" aria-pressed={font === "serif"} onClick={() => apply(size, "serif")}>
            Serif
          </button>
          <button type="button" aria-pressed={font === "sans"} onClick={() => apply(size, "sans")}>
            Sans
          </button>
        </div>
      ) : null}
      <Pager prev={prev} next={next} />
      <div className="reader-column scripture-flow" ref={column} onClick={onVerseClick}>
        {children}
      </div>
      <Pager prev={prev} next={next} />
      <nav className="reader-arrows" aria-label="Chapters">
        <Arrow href={prev?.href} label={prev ? `Previous: ${prev.title}` : "Previous"} disabled={!prev} direction="prev" />
        <Arrow href={next?.href} label={next ? `Next: ${next.title}` : "Next"} disabled={!next} direction="next" />
      </nav>
      {selected ? (
        <div className="verse-tools" role="dialog" aria-label={selected.title}>
          <div className="verse-tool-actions">
            <button type="button" className="share-icon" onClick={copyVerse} aria-label="Copy" title="Copy">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 8h10v12H8V8zm-2-3h10v2H8V5H6v12H4V5h2z" /></svg>
            </button>
            <a className="share-icon" href={selected.path} aria-label="Open verse page" title="Open verse page">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth="1.8" d="M8 6H5v13h13v-3M11 5h8v8M19 5l-9 9" /></svg>
            </a>
          </div>
          <ShareMenu title={selected.title} path={selected.path} text={selected.text} />
          <button type="button" className="sheet-close" aria-label="Close" onClick={() => setSelected(null)}>
            ×
          </button>
        </div>
      ) : null}
      {picker ? (
        <div className="sheet" role="dialog" aria-modal="true" aria-label={activeBook ? activeBook.label : "Books"}>
          <div className="sheet-head">
            {activeBook ? (
              <button type="button" onClick={() => setOpenBook(null)}>
                Books
              </button>
            ) : (
              <span>Books</span>
            )}
            <button type="button" className="sheet-close" aria-label="Close" onClick={() => setPicker(false)}>
              ×
            </button>
          </div>
          {activeBook ? (
            <div className="chapter-grid">
              {activeBook.chapters.map((chapter) => (
                <a key={chapter.slug} href={chapter.href} aria-current={chapter.href === path ? "page" : undefined}>
                  {chapter.mark}
                </a>
              ))}
            </div>
          ) : (
            <ul className="book-picker">
              {books.map((book) => (
                <li key={book.slug}>
                  {book.chapters.length === 1 ? (
                    <a href={book.chapters[0].href}>{book.label}</a>
                  ) : (
                    <button type="button" onClick={() => setOpenBook(book.slug)}>
                      <span>{book.label}</span>
                      <span className="muted">{book.title}</span>
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}

function Pager({ prev, next }: { prev: ReadingStop | null; next: ReadingStop | null }) {
  return (
    <nav className="pager" aria-label="Chapters">
      {prev ? (
        <a rel="prev" href={prev.href}>
          <span>Previous</span>
          {prev.title}
        </a>
      ) : (
        <span />
      )}
      {next ? (
        <a rel="next" href={next.href}>
          <span>Next</span>
          {next.title}
        </a>
      ) : (
        <span />
      )}
    </nav>
  );
}

function Arrow({
  href,
  label,
  disabled,
  direction,
}: {
  href?: string;
  label: string;
  disabled?: boolean;
  direction: "prev" | "next";
}) {
  const mark = direction === "prev" ? "‹" : "›";
  if (!href || disabled) {
    return (
      <span className="reader-arrow is-disabled" aria-hidden="true">
        {mark}
      </span>
    );
  }
  return (
    <a className="reader-arrow" href={href} aria-label={label} title={label} rel={direction === "prev" ? "prev" : "next"}>
      {mark}
    </a>
  );
}
