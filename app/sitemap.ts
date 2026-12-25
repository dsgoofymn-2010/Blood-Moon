import type { MetadataRoute } from "next";
import { getMemberPageHref, members } from "@/data/members";
import { siteUrl } from "@/lib/metadata";
import { getAllWriteups } from "@/lib/writeups";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    { url: `${siteUrl}/weekly`, lastModified, changeFrequency: "daily", priority: 0.9 },
    {
      url: `${siteUrl}/achievements`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/writeups`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];

  const memberRoutes: MetadataRoute.Sitemap = members.map((member) => ({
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
