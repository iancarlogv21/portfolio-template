// app/layout.tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono, Source_Serif_4 } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import ImageGuard from "@/components/ImageGuard";
import { site, siteTitle } from "@/data/site";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Serif for quotes (recommendations)
const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const SITE_DESCRIPTION = site.description;

// Structured data: tells Google (and AI search) who this site is about, for a richer search result
const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${site.url}/#person`,
      name: site.name,
      url: site.url,
      image: `${site.url}${site.photo}`,
      jobTitle: site.role,
      address: { "@type": "PostalAddress", addressRegion: site.region, addressCountry: site.country },
      description: SITE_DESCRIPTION,
      hasOccupation: { "@type": "Occupation", name: site.role },
      knowsAbout: ["Next.js", "React", "TypeScript", "Supabase", "Tailwind CSS", "Full-stack web development"],
      // Profiles that belong to the same person. Read by search engines only (not shown on the page).
      sameAs: [...site.links.map((l) => l.href), ...(site.credly ? [site.credly] : [])],
    },
    {
      "@type": "WebSite",
      "@id": `${site.url}/#site`,
      url: site.url,
      name: site.name,
      author: { "@id": `${site.url}/#person` },
      inLanguage: "en",
    },
  ],
};

export const metadata: Metadata = {
  // Official address: link previews and the canonical URL use it (set it in data/site.ts)
  metadataBase: new URL(site.url),
  title: siteTitle,
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.name,
    title: siteTitle,
    description: SITE_DESCRIPTION,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: SITE_DESCRIPTION,
  },
  icons: {
    // Replace the files in /public/icons with your own (same sizes)
    icon: [
      { url: "/icons/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icons/icon-96.png", sizes: "96x96", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: { url: "/icons/apple-icon.png", sizes: "180x180", type: "image/png" },
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  // Feels like an app on phones: no pinch zoom and no zoom when a text box is tapped
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${sourceSerif.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          // Escaping "<" keeps the JSON from ever closing the script tag early
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c") }}
        />
        {children}
        {/* Photos are view-only: no right-click / long-press save or open, no dragging out */}
        <ImageGuard />
        {/* Page speed, and visits by country and referrer. Both scripts exist only on Vercel. */}
        {process.env.VERCEL && (
          <>
            <SpeedInsights />
            <Analytics />
          </>
        )}
      </body>
    </html>
  );
}