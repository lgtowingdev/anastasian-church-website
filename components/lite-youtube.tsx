"use client";

import { useState } from "react";

export function LiteYouTube({ id, title, short = false }: { id: string; title: string; short?: boolean }) {
  const [play, setPlay] = useState(false);
  const thumb = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  if (play) {
    return (
      <div className={short ? "lite short" : "lite"}>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    );
  }
  return (
    <div className={short ? "lite short" : "lite"}>
      <button type="button" onClick={() => setPlay(true)} aria-label={`Play video: ${title}`}>
        {/* youtube thumbnail host; the iframe stays on youtube-nocookie until play */}
        <img src={thumb} alt="" width={480} height={360} />
        <span className="play-badge">Play</span>
      </button>
    </div>
  );
}
