import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { BackToTop } from "@/components/layout/BackToTop";
import { Footer } from "@/components/layout/Footer";
import { getAccount } from "@/lib/accounts";
import { Navbar } from "@/components/layout/Navbar";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { team } from "@/data/team";

const siteUrl = team.seo.url.replace(/\/$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: team.seo.title,
    template: `%s | ${team.name}`,
  },
  description: team.seo.description,
  applicationName: team.name,
  authors: [{ name: team.name, url: siteUrl }],
  creator: team.name,
  publisher: team.name,
  keywords: [
    "Bl0odM0on",
    "Cyber Moon",
    "Indian CTF team",
    "Capture The Flag",
    "cybersecurity",
    "CTFtime",
    "security writeups",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: team.seo.locale,
    url: siteUrl,
    siteName: team.name,
    title: team.seo.title,
    description: team.seo.description,
    images: [
      {
        url: "/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Bl0odM0on, Indian Capture The Flag team, under a blood red moon.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: team.seo.title,
    description: team.seo.description,
    images: ["/images/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#000000",
  colorScheme: "dark",
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: team.name,
      alternateName: team.alias,
      url: siteUrl,
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/logo/bl0odm0on-mark.png`,
        width: 1024,
        height: 1024,
      },
      description: team.description,
      sameAs: [team.ctftime.profileUrl],
      address: {
        "@type": "PostalAddress",
        addressCountry: team.countryCode,
      },
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: team.name,
      description: team.seo.description,
      inLanguage: "en-IN",
      publisher: { "@id": `${siteUrl}/#organization` },
    },
  ],
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const account = await getAccount();
  const player = account?.status === "approved" ? null : account;
  const membership = !player ? null : player.needsProfile ? "complete"
    : player.status === "pending" ? "pending" : "apply";
  return (
    <html lang="en-IN" data-scroll-behavior="smooth">
      <head>
        <link
          rel="preload"
          href="/fonts/bebas-neue-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/space-grotesk-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/inter-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <div aria-hidden="true" id="page-start" />
        <SmoothScroll />
        <Navbar
          accountLabel={player ? player.username || "Set username" : account ? "My account" : "Log in / Sign up"}
          membership={membership}
        />
        <main id="main-content">{children}</main>
        <Footer />
        <BackToTop />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
      </body>
    </html>
  );
}
