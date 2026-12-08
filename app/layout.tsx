import type { Metadata } from "next";
import Script from "next/script";
import { BookBanner } from "@/components/book-banner";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { JsonLd } from "@/components/json-ld";
import { MobileNavProvider } from "@/components/mobile-nav";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import { body, display, displayItalic, ui } from "./fonts";
import "./globals.css";

const themeBoot = `(function(){try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark"){document.documentElement.setAttribute("data-theme",t);}}catch(e){}try{var raw=localStorage.getItem("reader-settings");if(!raw)return;var s=JSON.parse(raw);if(s.size)document.documentElement.style.setProperty("--reader-size",s.size+"px");if(s.font==="serif"||s.font==="sans")document.documentElement.setAttribute("data-reader-font",s.font);}catch(e){}})();`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "The Anastasian Church", template: "%s · The Anastasian Church" },
  description: "The Anastasian Church",
  applicationName: "The Anastasian Church",
  authors: [{ name: "The Anastasian Church" }],
  openGraph: { siteName: "The Anastasian Church", type: "website" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${display.variable} ${displayItalic.variable} ${body.variable} ${ui.variable}`}
    >
      <body>
        <Script id="theme-boot" strategy="beforeInteractive">
          {themeBoot}
        </Script>
        <a className="skip" href="#content">
          Skip to content
        </a>
        <MobileNavProvider>
          <Header />
          {children}
          <BookBanner />
          <Footer />
        </MobileNavProvider>
        <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
      </body>
    </html>
  );
}
