import type { Metadata } from "next";
import { CHANNEL, absoluteUrl, readBookLinks, siteUrl } from "./site";
import type { BookLinks } from "./types";

export function pageMetadata(input: {
  title: string;
  description: string;
  path: string;
  image: string;
  noindex?: boolean;
}): Metadata {
  const url = absoluteUrl(input.path);
  const image = absoluteUrl(input.image);
  return {
    title: input.title,
    description: input.description,
    alternates: { canonical: url },
    robots: input.noindex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      title: input.title,
      description: input.description,
      url,
      siteName: "The Anastasian Church",
      type: "website",
      images: [{ url: image, width: 1200, height: 630, alt: input.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
      images: [image],
    },
  };
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "The Anastasian Church",
    url: siteUrl(),
    logo: absoluteUrl("/images/sign-of-anastasia-gold.png"),
    sameAs: [CHANNEL.url],
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "The Anastasian Church",
    url: siteUrl(),
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteUrl()}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function bookJsonLd(links: BookLinks = readBookLinks()) {
  const offers = [
    links.paperbackUrl ? { "@type": "Offer", url: links.paperbackUrl, category: "Paperback" } : null,
    links.kindleUrl ? { "@type": "Offer", url: links.kindleUrl, category: "Kindle" } : null,
  ].filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": offers.length ? ["Book", "Product"] : "Book",
    name: "The Book of Anastasis",
    author: { "@type": "Organization", name: "The Anastasian Church" },
    url: absoluteUrl("/book"),
    image: absoluteUrl("/images/book-cover.jpg"),
    inLanguage: "en",
    ...(offers.length ? { offers } : {}),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function chapterJsonLd(name: string, path: string, position?: number | null) {
  return {
    "@context": "https://schema.org",
    "@type": "Chapter",
    name,
    url: absoluteUrl(path),
    isPartOf: {
      "@type": "Book",
      name: "The Book of Anastasis",
      url: absoluteUrl("/book"),
    },
    ...(position ? { position } : {}),
  };
}

export function videoJsonLd(input: {
  title: string;
  description: string;
  id: string;
  publishAt: string;
  path: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: input.title,
    description: input.description,
    thumbnailUrl: [`https://i.ytimg.com/vi/${input.id}/hqdefault.jpg`],
    uploadDate: input.publishAt,
    embedUrl: `https://www.youtube-nocookie.com/embed/${input.id}`,
    url: absoluteUrl(input.path),
    publisher: { "@type": "Organization", name: "The Anastasian Church" },
  };
}
