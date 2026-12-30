import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "StorySpark",
    short_name: "StorySpark",
    description: "Short Nigerian and African serial stories, chapter by chapter.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#FFF9F2",
    theme_color: "#FF5A3C",
    icons: [
      { src: "/icons/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
  };
}
