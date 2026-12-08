"use client";

import { useEffect, useState } from "react";

type Theme = "dark" | "light";

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme");
    if (current === "light" || current === "dark") setTheme(current);
  }, []);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* storage may be blocked */
    }
    setTheme(next);
  }

  const label = theme === "dark" ? "Light" : "Dark";
  return (
    <button type="button" className="theme-toggle" onClick={toggle} aria-pressed={theme === "light"} aria-label={label} title={label}>
      <span className="theme-word">{label}</span>
      <span className="theme-icon" aria-hidden="true">
        {theme === "dark" ? (
          <svg viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M18 6l-1.6 1.6M7.6 16.4 6 18" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24">
            <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" d="M16.5 14.5A6.2 6.2 0 0 1 9.2 6 6.5 6.5 0 1 0 16.5 14.5z" />
          </svg>
        )}
      </span>
    </button>
  );
}
