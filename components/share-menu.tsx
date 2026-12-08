"use client";

import { useEffect, useState } from "react";

function absoluteUrl(path: string) {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://anastasian.vercel.app").replace(/\/$/, "");
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

type Props = {
  title: string;
  path: string;
  text?: string;
  image?: string;
  compact?: boolean;
};

function messageFor(title: string, url: string, text?: string) {
  const quote = !text ? "" : text.length > 280 ? `${text.slice(0, 277).trimEnd()}…` : text;
  return [title, quote, url].filter(Boolean).join("\n");
}

function Icon({ d, stroke = false }: { d: string; stroke?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {stroke ? (
        <path d={d} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d={d} fill="currentColor" />
      )}
    </svg>
  );
}

const ICONS = {
  facebook: "M15 8h-2.2V6.6c0-.5.3-.6.6-.6H15V3.5h-2.3C10.2 3.5 9 4.8 9 7v1H7.5V11H9v9.5h3V11h2.1l.4-3H12V8.4c0-.2.2-.4.5-.4H15V8z",
  x: "M4 4.8h3.1l4.1 5.5L15.8 4.8H20l-6.1 7.3L20.2 19.2h-3.1l-4.5-6-4.6 6H4.2l6.6-8.4L4 4.8zm3.2 1.3 9.4 11.8h1.2L8.4 6.1H7.2z",
  whatsapp: "M12 3.2A8.7 8.7 0 0 0 4.6 16.3L3.4 20.6l4.4-1.2A8.8 8.8 0 1 0 12 3.2zm4.7 12.4c-.2.6-1.1 1-1.6 1.1-.4 0-.9.2-3.1-.7-2.6-1.1-4.3-3.7-4.4-3.9-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.2c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5.2.6.8 2 .8 2.1.1.2 0 .3-.1.5l-.4.5c-.1.2-.3.3-.1.6.2.3.7 1.2 1.6 1.9 1.1.9 2 1.1 2.3 1.3.2.1.4.1.6-.1l.7-.8c.2-.2.3-.2.6-.1.2.1 1.6.8 1.9.9.3.2.4.2.5.3.1.3 0 .8-.2 1.3z",
  telegram: "M20.5 4.3 3.7 10.8c-1.1.4-1.1 1.1-.2 1.4l4.3 1.3 10-6.3c.5-.3.9-.1.5.2l-8.1 7.3-.3 4.4c.4 0 .6-.2.9-.5l2.1-2 4.4 3.2c.8.4 1.4.2 1.6-.8l2.9-13.6c.3-1.2-.4-1.7-1.3-1.3z",
  reddit: "M14.8 13.2a1.2 1.2 0 1 1-2.3.4 1.2 1.2 0 0 1 2.3-.4zM9.2 13.6a1.2 1.2 0 1 0 .4-2.3 1.2 1.2 0 0 0-.4 2.3zM12 8.2l.7-3.2 2.2.5a1.1 1.1 0 1 0 .1-.8l-2.6-.6a.4.4 0 0 0-.5.3l-.8 3.6A5.4 5.4 0 0 0 7 9.4a1.6 1.6 0 1 0-1.5 2.6 3 3 0 0 0-.1.7c0 2.4 2.8 4.3 6.3 4.3s6.3-1.9 6.3-4.3a3 3 0 0 0-.1-.7 1.6 1.6 0 1 0-1.4-2.6 5.2 5.2 0 0 0-4.5-1.2zM8.2 15.4c-.6.6-1.5.7-1.7.3s.4-1.1 1-.7 1.5.1.7.4zm7.6.3c-.2.4-1.1.3-1.7-.3s-.1-1 .7-.4 1.5 1.1 1 .7z",
  linkedin: "M6.5 9.5H3.7V20h2.8V9.5zM5.1 4.2A1.6 1.6 0 1 0 5.1 7.4 1.6 1.6 0 0 0 5.1 4.2zM20.3 13.3c0-2.6-1.4-3.8-3.3-3.8a2.8 2.8 0 0 0-2.5 1.4h-.1V9.5H11.7c0 1.3 0 10.5 0 10.5h2.8v-5.9c0-.3 0-.6.1-.9.3-.6.9-1.3 1.9-1.3 1.4 0 1.9 1 1.9 2.6V20h2.8v-6.7z",
  pinterest: "M12 3.2A8.8 8.8 0 0 0 8.4 20c-.1-.7-.2-1.8 0-2.6l1.6-6.6s-.4-.8-.4-2c0-1.9 1.1-3.3 2.5-3.3 1.2 0 1.7.9 1.7 1.9 0 1.2-.7 2.9-1.1 4.5-.3 1.3.7 2.4 2 2.4 2.4 0 4-3 4-6.6 0-2.7-1.8-4.8-5.2-4.8A5.4 5.4 0 0 0 6.6 9c0 1.1.3 1.9.8 2.5.1.1.1.2.1.3l-.3 1.2c0 .2-.2.3-.4.2-1.4-.6-2-2.2-2-4 0-3 2.5-6.6 7.5-6.6 4 0 6.6 2.9 6.6 6 0 4.1-2.3 7.2-5.6 7.2-1.1 0-2.2-.6-2.5-1.3l-.7 2.6a8.8 8.8 0 0 0 2.4.4 8.8 8.8 0 0 0 0-17.6z",
  threads: "M12.2 3.2c-2.4 0-4 .6-5.1 1.8-.9 1-1.3 2.4-1.2 4 .1 2.2 1 3.7 2.6 4.5 1.1.5 2.4.7 3.8.6 1.5-.1 2.6-.5 3.4-1.2l-.8-1.1c-.6.5-1.5.9-2.6 1-1.1.1-2-.1-2.8-.5-.9-.4-1.5-1.2-1.7-2.4h7.1c.1-.3.1-.7.1-1.1 0-1.6-.4-2.9-1.2-3.7-1-.9-2.4-1.4-4.1-1.4zm-.2 2.2c1.1 0 1.9.3 2.4.8.4.4.7 1.1.7 2H8.8c.1-1.7.9-2.8 3.2-2.8zM16.6 12.6c-.2 2.6-1.5 4.6-3.6 5.6-1.6.8-3.6 1.1-5.6.8-2.3-.3-4.2-1.4-5.4-3.1l1.1-.8c1 1.4 2.5 2.3 4.4 2.6 1.6.2 3.2 0 4.5-.6 1.6-.8 2.6-2.3 2.8-4.3l1.8-.2z",
  bluesky: "M12 13.2c-.8 1.5-2.3 3.6-4.1 5.1-1.5 1.2-2.2.5-2.5-.2-.4-1-.3-2.2 1.2-6.2C4.2 8.4 3.2 5.6 4.4 4.6c1.1-.9 2.8-.2 4.6 2.4 1.8-2.6 3.5-3.3 4.6-2.4 1.2 1 0.2 3.8-2.2 7.3 1.5 4 1.6 5.2 1.2 6.2-.3.7-1 .4-2.5.2-1.8-1.5-3.3-3.6-4.1-5.1z",
  email: "M3 6.5h18v11H3v-11zm1.6 1.2 7.4 5.2 7.4-5.2H4.6z",
  sms: "M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-4 3v-3H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z",
  copy: "M8 8h10v12H8V8zm-2-3h10v2H8V5H6v12H4V5h2z",
  device: "M12 3v9M8.5 6.5 12 3l3.5 3.5M6 12v7h12v-7",
} as const;

export function ShareMenu({ title, path, text, image }: Props) {
  const url = absoluteUrl(path);
  const message = messageFor(title, url, text);
  const media = image ? absoluteUrl(image) : absoluteUrl("/images/book-cover.jpg");
  const enc = encodeURIComponent;
  const [copied, setCopied] = useState(false);
  const [canNative, setCanNative] = useState(false);

  useEffect(() => {
    setCanNative(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  const links: { key: keyof typeof ICONS; label: string; href: string; stroke?: boolean }[] = [
    { key: "facebook", label: "Share on Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}` },
    { key: "x", label: "Share on X", href: `https://twitter.com/intent/tweet?text=${enc(message)}` },
    { key: "whatsapp", label: "Share on WhatsApp", href: `https://wa.me/?text=${enc(message)}` },
    { key: "telegram", label: "Share on Telegram", href: `https://t.me/share/url?url=${enc(url)}&text=${enc(title)}` },
    { key: "reddit", label: "Share on Reddit", href: `https://www.reddit.com/submit?url=${enc(url)}&title=${enc(title)}` },
    { key: "linkedin", label: "Share on LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}` },
    { key: "pinterest", label: "Share on Pinterest", href: `https://pinterest.com/pin/create/button/?url=${enc(url)}&description=${enc(title)}&media=${enc(media)}` },
    { key: "threads", label: "Share on Threads", href: `https://www.threads.net/intent/post?text=${enc(message)}` },
    { key: "bluesky", label: "Share on Bluesky", href: `https://bsky.app/intent/compose?text=${enc(message)}` },
    { key: "email", label: "Share by email", href: `mailto:?subject=${enc(title)}&body=${enc(message)}` },
    { key: "sms", label: "Share by text", href: `sms:?&body=${enc(message)}` },
  ];

  function onCopy() {
    const done = () => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    };
    const write = navigator.clipboard?.writeText(url);
    if (write) write.then(done).catch(() => fallback(done));
    else fallback(done);
  }

  function fallback(done: () => void) {
    const input = document.createElement("textarea");
    input.value = url;
    document.body.appendChild(input);
    input.select();
    document.execCommand("copy");
    input.remove();
    done();
  }

  return (
    <div className="share" role="group" aria-label="Share">
      <ul className="share-icons">
        {links.map((link) => (
          <li key={link.key}>
            <a
              className="share-icon"
              href={link.href}
              {...(link.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              aria-label={link.label}
              title={link.label}
            >
              <Icon d={ICONS[link.key]} />
            </a>
          </li>
        ))}
        <li>
          <button type="button" className="share-icon" onClick={onCopy} aria-label={copied ? "Copied" : "Copy link"} title={copied ? "Copied" : "Copy link"}>
            <Icon d={ICONS.copy} />
          </button>
        </li>
        {canNative ? (
          <li className="share-native">
            <button
              type="button"
              className="share-icon"
              aria-label="Share"
              title="Share"
              onClick={() => {
                navigator.share?.({ title, text: text || title, url }).catch(() => undefined);
              }}
            >
              <Icon d={ICONS.device} stroke />
            </button>
          </li>
        ) : null}
      </ul>
    </div>
  );
}
