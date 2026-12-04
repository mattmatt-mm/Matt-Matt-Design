import type { Metadata, Viewport } from "next";
import { SquircleNoScript } from "@squircle-js/react";
import {
  person,
  siteDescription,
  siteKeywords,
  siteName,
  siteShortName,
  siteSocialImage,
  siteTitle,
  siteUrl,
} from "@/lib/site";
import { AIExperience } from "@/components/ai/AIExperience";
import { getPortfolioSearchEntries, getTourCatalog } from "@/lib/content";
import { DetailTransition } from "@/components/effects/DetailTransition";
import { SmoothScrollLens } from "@/components/effects/SmoothScrollLens";
import { ImageZoom } from "@/components/effects/ImageZoom";
import { ThumbnailMorph } from "@/components/effects/ThumbnailMorph";
import { ViewCursor } from "@/components/effects/ViewCursor";
import { restoreAppearance, SYSTEM_LIGHT_THEME_COLOR_META_ID, THEME_COLORS, THEME_COLOR_META_ID } from "@/lib/site-appearance";
import { preparePortfolioLaunch } from "@/lib/portfolio-launch";
import { prepareDockHistory } from "@/lib/dock-history";
import "allo-font";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: `%s — ${siteName}`,
  },
  description: siteDescription,
  applicationName: siteName,
  keywords: siteKeywords,
  authors: [{ name: person.name, url: siteUrl }],
  creator: person.name,
  publisher: siteName,
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    url: "/",
    type: "website",
    siteName,
    locale: "en_US",
    images: [siteSocialImage],
  },
  twitter: { card: "summary_large_image" },
  appleWebApp: {
    capable: true,
    title: siteShortName,
    statusBarStyle: "default",
  },
  alternates: {
    types: { "application/rss+xml": "/feed.xml" },
  },
};

export const viewport: Viewport = {
  colorScheme: "dark light",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [tourCatalog, browseEntries] = await Promise.all([getTourCatalog(), getPortfolioSearchEntries()]);
  return (
    <html lang="en" data-site-theme="dark" suppressHydrationWarning>
      <head>
        <meta
          id={THEME_COLOR_META_ID}
          name="theme-color"
          media="all"
          content={THEME_COLORS.dark}
          suppressHydrationWarning
        />
        <meta
          id={SYSTEM_LIGHT_THEME_COLOR_META_ID}
          name="theme-color"
          media="(prefers-color-scheme: light)"
          content={THEME_COLORS.light}
          suppressHydrationWarning
        />
        <meta name="theme-color" media="(prefers-color-scheme: dark)" content={THEME_COLORS.dark} />
        <script dangerouslySetInnerHTML={{ __html: restoreAppearance }} />
        <script dangerouslySetInnerHTML={{ __html: preparePortfolioLaunch }} />
        <script dangerouslySetInnerHTML={{ __html: prepareDockHistory }} />
      </head>
      {/* Browser extensions (Grammarly, password managers) add attributes to
          <body> before React hydrates, which otherwise reports a mismatch that
          has nothing to do with this code. This suppresses the warning for
          <body>'s own attributes only — one level deep — so genuine hydration
          bugs anywhere inside the app are still reported. */}
      <body suppressHydrationWarning>
        <SquircleNoScript />
        <DetailTransition>
          <AIExperience tourCatalog={tourCatalog} browseEntries={browseEntries}>
            <div data-lens-content>{children}</div>
          </AIExperience>
        </DetailTransition>
        <SmoothScrollLens />
        <ImageZoom />
        <ThumbnailMorph />
        <ViewCursor />
      </body>
    </html>
  );
}
