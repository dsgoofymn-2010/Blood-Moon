import { getSite } from "@/lib/site";
import type { MetadataRoute } from "next";
import { getMemberPageHref } from "@/data/members";
import { siteUrl } from "@/lib/metadata";
import { getAllWriteups } from "@/lib/writeups";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteUrl}/achievements`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/hunters`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/events`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/writeups`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];

  const memberRoutes: MetadataRoute.Sitemap = (await getSite()).players.map((member) => ({
    url: `${siteUrl}${getMemberPageHref(member)}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const writeupRoutes: MetadataRoute.Sitemap = getAllWriteups().map((writeup) => ({
    url: `${siteUrl}/writeups/${writeup.slug}`,
    lastModified: new Date(`${writeup.date}T00:00:00Z`),
    changeFrequency: "yearly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...memberRoutes, ...writeupRoutes];
}
