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

function mastodonUrl(instance: string, text: string) {
  const host = instance.trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(host)) return null;
  return `https://${host}/share?text=${encodeURIComponent(text)}`;
}

export function ShareMenu({ title, path, text, image, compact = false }: Props) {
  const url = absoluteUrl(path);
  const message = messageFor(title, url, text);
  const media = image ? absoluteUrl(image) : absoluteUrl("/images/book-cover.jpg");
  const enc = encodeURIComponent;
  const links: { name: string; href: string; external?: boolean }[] = [
    { name: "X", href: `https://twitter.com/intent/tweet?text=${enc(message)}`, external: true },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`, external: true },
    { name: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`, external: true },
    { name: "Reddit", href: `https://www.reddit.com/submit?url=${enc(url)}&title=${enc(title)}`, external: true },
    { name: "WhatsApp", href: `https://wa.me/?text=${enc(message)}`, external: true },
    { name: "Telegram", href: `https://t.me/share/url?url=${enc(url)}&text=${enc(title)}`, external: true },
    { name: "Pinterest", href: `https://pinterest.com/pin/create/button/?url=${enc(url)}&description=${enc(title)}&media=${enc(media)}`, external: true },
    { name: "Tumblr", href: `https://www.tumblr.com/widgets/share/tool?canonicalUrl=${enc(url)}&title=${enc(title)}`, external: true },
    { name: "Threads", href: `https://www.threads.net/intent/post?text=${enc(message)}`, external: true },
    { name: "Bluesky", href: `https://bsky.app/intent/compose?text=${enc(message)}`, external: true },
    { name: "Email", href: `mailto:?subject=${enc(title)}&body=${enc(message)}` },
    { name: "SMS", href: `sms:?&body=${enc(message)}` },
  ];
  const [copied, setCopied] = useState(false);
  const [instance, setInstance] = useState("mastodon.social");
  const [canNative, setCanNative] = useState(false);

  useEffect(() => {
    setCanNative(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  function onCopy() {
    const done = () => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).then(done).catch(() => fallback(done));
    } else fallback(done);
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

  function onNative() {
    if (navigator.share) {
      navigator.share({ title, text: text || title, url }).catch(() => undefined);
    }
  }

  const mastodon = mastodonUrl(instance, message);
  const body = (
    <>
      <ul className="share-links">
        {links.map((link) => (
          <li key={link.name}>
            <a href={link.href} {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              {link.name}
            </a>
          </li>
        ))}
        <li>
          <button type="button" onClick={onCopy}>
            {copied ? "Copied" : "Copy link"}
          </button>
        </li>
        {canNative ? (
          <li>
            <button type="button" onClick={onNative}>
              This device
            </button>
          </li>
        ) : null}
      </ul>
      <form
        className="mastodon-row"
        onSubmit={(event) => {
          event.preventDefault();
          if (mastodon) window.open(mastodon, "_blank", "noopener");
        }}
      >
        <label>
          Mastodon instance
          <input value={instance} onChange={(event) => setInstance(event.target.value)} inputMode="url" />
        </label>
        <button type="submit" disabled={!mastodon}>
          Mastodon
        </button>
      </form>
    </>
  );

  if (compact) {
    return (
      <details className="share">
        <summary>Share</summary>
        {body}
      </details>
    );
  }
  return (
    <div className="share share-open">
      <p className="kicker">Share</p>
      {body}
    </div>
  );
}
