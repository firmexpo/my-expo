import type { Metadata, Viewport } from "next";
import "@fontsource/laila/400.css";
import "@fontsource/laila/500.css";
import "@fontsource/laila/600.css";
import "@fontsource/laila/700.css";
import "@fontsource/inter/400.css";
import "./globals.css";
import { site } from "@/lib/site";
import Script from "next/script";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — ${site.tagline}`,
    template: `%s — ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  category: "business",
  classification: "Digital exposition and virtual trade show platform",
  keywords: [
    // Core
    "digital exposition platform",
    "digital expo",
    "virtual expo",
    "online trade show",
    "virtual trade show",
    "digital trade show",
    "online exhibition",
    "virtual exhibition platform",
    "business exhibition online",
    "company innovation showcase",
    "innovation showcase",
    "corporate exhibition",
    "permanent digital exhibition",
    "digital exhibition booth",
    "exhibitor platform",
    "exhibit your company",
    "Firm Expo",
    "FirmExpo",

    // Platform capabilities
    "library of industries",
    "B2B global outreach",
    "industrial events locator",
    "business events near me",
    "global business events",
    "live convention streaming",
    "business summit online",
    "dealer network",
    "shipping communities",
    "global business connections",
    "digital business platform",

    // Homepage perspectives
    "business perspectives",
    "digital innovation showcase",
    "industry discovery platform",
    "find industrial events",
    "nearby business events",
    "live summit streaming",
    "convention streaming",
    "dealer connections",
    "shipping network",
    "business community platform",
    "exhibit innovations online",

    // Global / international
    "Global Firm Expo",
    "Global Business Expo",
    "International Business Expo",
    "International Trade Expo",
    "World Business Expo",
    "International Investment Platform",
    "Global Business Growth",
    "International Business Growth",
    "Business Investment Platform",
    "Cross Border Business Expo",

    // Firm Expo — city / country pairings
    "Firm Expo London",
    "Firm Expo Dubai",
    "Firm Expo New York",
    "Firm Expo Singapore",
    "Firm Expo Paris",
    "Firm Expo Tokyo",
    "Firm Expo Berlin",
    "Firm Expo Toronto",
    "Firm Expo Sydney",
    "Firm Expo Mumbai",
    "Firm Expo Riyadh",
    "Firm Expo Abu Dhabi",
    "Firm Expo Hong Kong",
    "Firm Expo India",
    "Firm Expo UAE",
    "Firm Expo USA",
    "Firm Expo UK",

    // Business Expo — city / country pairings
    "Business Expo Dubai",
    "Business Expo London",
    "Business Expo New York",
    "Business Expo Singapore",
    "Business Expo Paris",
    "Business Expo Tokyo",
    "Business Expo Berlin",
    "Business Expo Toronto",
    "Business Expo Sydney",
    "Business Expo Mumbai",
    "Business Expo Riyadh",
    "Business Expo Abu Dhabi",
    "Business Expo Hong Kong",
    "Business Expo India",
    "Business Expo UAE",
    "Business Expo USA",
    "Business Expo UK",
  ],
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  publisher: site.name,
  alternates: {
    canonical: "/",
  },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    url: "/",
    locale: site.locale,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    site: site.twitterHandle,
    creator: site.twitterHandle,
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
  appleWebApp: {
    capable: true,
    title: site.name,
    statusBarStyle: "default",
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  other: {
    "msapplication-TileColor": site.themeColor,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: site.backgroundColor,
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${site.url}/#organization`,
        name: site.name,
        alternateName: site.alternateName,
        url: site.url,
        email: site.email,
        description: site.description,
        slogan: site.tagline,
        logo: {
          "@type": "ImageObject",
          url: `${site.url}/icon-512.png`,
          width: 512,
          height: 512,
        },
        image: `${site.url}/brand/logo-full.png`,
        sameAs: [site.linkedin, site.instagram, site.twitter, site.facebook],
        knowsAbout: [
          "Digital expositions",
          "Business innovation showcases",
          "Library of industries",
          "B2B global outreach",
          "Industrial event discovery",
          "Live convention and summit streaming",
          "Dealer networks and shipping communities",
          "Business community building",
        ],
        contactPoint: [
          {
            "@type": "ContactPoint",
            email: site.email,
            contactType: "customer support",
            availableLanguage: [site.language],
          },
          {
            "@type": "ContactPoint",
            email: site.communityEmail,
            contactType: "community enquiries",
            availableLanguage: [site.language],
          },
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${site.url}/#website`,
        url: site.url,
        name: site.name,
        alternateName: site.alternateName,
        description: site.shortDescription,
        publisher: { "@id": `${site.url}/#organization` },
        inLanguage: site.language,
      },
      {
        "@type": "WebPage",
        "@id": `${site.url}/#webpage`,
        url: `${site.url}/`,
        name: `${site.name} — ${site.tagline}`,
        description: site.shortDescription,
        isPartOf: { "@id": `${site.url}/#website` },
        about: { "@id": `${site.url}/#organization` },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: `${site.url}/icon-512.png`,
        },
        inLanguage: site.language,
        hasPart: [
          {
            "@type": "WebPageElement",
            name: "Digital showcase",
            description:
              "Where companies digitally expose their innovations: one permanent exhibition of what a business has built, where it is headed, and what it stands for.",
          },
          {
            "@type": "WebPageElement",
            name: "Library of industries",
            description:
              "A library of industries with solutions for global B2B outreach and hassle-free business interest across markets.",
          },
          {
            "@type": "WebPageElement",
            name: "Industrial events locator",
            description:
              "Find upcoming business events at nearby venues or on the global stage, with indexed events and quick search.",
          },
          {
            "@type": "WebPageElement",
            name: "Live conventions and summits",
            description:
              "Join the business conventions and summits you are interested in, streaming live with the ideas they bring.",
          },
          {
            "@type": "WebPageElement",
            name: "Dealer and shipping connections",
            description:
              "Build connections with dealers and shipping communities, backed by a network that supports business relationships.",
          },
          {
            "@type": "WebPageElement",
            name: "FirmExpo community",
            description:
              "Join the FirmExpo community and be part of a global business exposition network.",
          },
        ],
      },
      {
        "@type": "Service",
        "@id": `${site.url}/#service`,
        name: "Digital exposition platform",
        serviceType: "Digital business exposition and virtual trade show",
        description: site.shortDescription,
        provider: { "@id": `${site.url}/#organization` },
        areaServed: { "@type": "Place", name: "Worldwide" },
        audience: {
          "@type": "BusinessAudience",
          audienceType: "Companies exhibiting and global business audiences",
        },
      },
    ],
  };

  return (
    <html lang={site.language}>
      <body>
        {/* Google tag (gtag.js)  */}
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-N8TZP040KX"></script>
        <Script  id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());

            gtag('config', 'G-N8TZP040KX');
          `}
        </Script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
