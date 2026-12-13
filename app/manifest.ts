import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "The Anastasian Church",
    short_name: "Anastasis",
    start_url: "/",
    display: "standalone",
    background_color: "#121c35",
    theme_color: "#121c35",
    icons: [
      { src: "/images/sign-of-anastasia-gold.png", sizes: "1254x1254", type: "image/png" },
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
