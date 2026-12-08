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
    <button type="button" className="theme-toggle" onClick={toggle} aria-pressed={theme === "light"}>
      {label}
    </button>
  );
}
