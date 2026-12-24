import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WriteupArticle } from "@/components/writeups/WriteupArticle";
import { team } from "@/data/team";
import { createPageMetadata, siteUrl } from "@/lib/metadata";
import { getAllWriteups, getWriteupBySlug } from "@/lib/writeups";

interface WriteupPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllWriteups().map((writeup) => ({ slug: writeup.slug }));
}

export async function generateMetadata({ params }: WriteupPageProps): Promise<Metadata> {
  const { slug } = await params;
  const writeup = getWriteupBySlug(slug);
  if (!writeup) {
    return { title: "Writeup not found" };
  }

  return createPageMetadata({
    title: writeup.title,
    description: writeup.description,
    path: `/writeups/${writeup.slug}`,
    type: "article",
  });
}

export default async function WriteupPage({ params }: WriteupPageProps) {
  const { slug } = await params;
  const writeup = getWriteupBySlug(slug);
  if (!writeup) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: writeup.title,
    description: writeup.description,
    datePublished: writeup.date,
    dateModified: writeup.date,
    inLanguage: "en-IN",
    articleSection: writeup.category,
    keywords: writeup.tags.join(", "),
    author: {
      "@type": "Person",
      name: writeup.author,
    },
    publisher: {
      "@type": "Organization",
      name: team.name,
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/logo/bl0odm0on-mark.png`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${siteUrl}/writeups/${writeup.slug}`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <WriteupArticle writeup={writeup} />
    </>
  );
}
