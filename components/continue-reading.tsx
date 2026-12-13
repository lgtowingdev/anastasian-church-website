"use client";

import { useEffect, useState } from "react";

export function ContinueReading() {
  const [item, setItem] = useState<{ href: string; label: string } | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("anastasis-last");
      if (!raw) return;
      const parsed = JSON.parse(raw) as { href?: string; label?: string };
      if (parsed.href && parsed.label) setItem({ href: parsed.href, label: parsed.label });
    } catch {
      /* ignore stored value */
    }
  }, []);

  if (!item) return null;
  return (
    <a className="btn" href={item.href}>
      Continue reading
    </a>
  );
}
