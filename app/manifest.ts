import type { MetadataRoute } from "next";
import { team } from "@/data/team";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: team.seo.title,
    short_name: team.name,
    description: team.description,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#000000",
    theme_color: "#000000",
    lang: "en-IN",
    categories: ["security", "technology", "education"],
    icons: [
      {
        src: "/logo/bl0odm0on-mark.png",
        sizes: "1024x1024",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/logo/bl0odm0on-mark.webp",
        sizes: "1024x1024",
        type: "image/webp",
        purpose: "any",
      },
      {
        src: "/icon.png",
        sizes: "256x256",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
