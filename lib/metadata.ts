import type { Metadata } from "next";
import { team } from "@/data/team";

export const siteUrl = team.seo.url.replace(/\/$/, "");

export const defaultOgImage = {
  url: "/images/og-image.jpg",
  width: 1200,
  height: 630,
  alt: "Bl0odM0on, Indian Capture The Flag team, under a blood red moon.",
};

interface PageMetadataOptions {
  /** Page title without the site suffix. The layout template appends "| Bl0odM0on". */
  title: string;
  description: string;
  /** Root-relative path, already URL-encoded where needed. */
  path: string;
  type?: "website" | "article" | "profile";
  images?: Array<{ url: string; width?: number; height?: number; alt: string }>;
}

/**
 * Builds consistent canonical, Open Graph and Twitter metadata for subpages.
 * The root layout supplies defaults for the homepage.
 */
export function createPageMetadata({
  title,
  description,
  path,
  type = "website",
  images,
}: PageMetadataOptions): Metadata {
  const socialTitle = `${title} | ${team.name}`;
  const socialImages = images && images.length > 0 ? images : [defaultOgImage];
  const canonical = path.startsWith("/") ? path : `/${path}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type,
      locale: team.seo.locale,
      url: canonical,
      siteName: team.name,
      title: socialTitle,
      description,
      images: socialImages,
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: socialImages.map((image) => image.url),
    },
  };
}
