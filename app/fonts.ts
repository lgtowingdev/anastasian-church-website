import localFont from "next/font/local";

export const display = localFont({
  src: "../public/fonts/cormorant.ttf",
  variable: "--font-display",
  display: "swap",
  weight: "300 700",
});

export const displayItalic = localFont({
  src: "../public/fonts/cormorant-italic.ttf",
  variable: "--font-display-italic",
  display: "swap",
  style: "italic",
  weight: "300 700",
});

export const body = localFont({
  src: "../public/fonts/source-serif.ttf",
  variable: "--font-body",
  display: "swap",
  weight: "200 900",
});

export const ui = localFont({
  src: "../public/fonts/outfit.ttf",
  variable: "--font-ui",
  display: "swap",
  weight: "100 900",
});
