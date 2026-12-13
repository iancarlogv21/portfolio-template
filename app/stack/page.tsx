// app/stack/page.tsx
// Its own address for search results and sharing: the portfolio with the Stack panel open.
import type { Metadata } from "next";
import PortfolioPage from "@/components/PortfolioPage";
import { site } from "@/data/site";

const title = `Stack — ${site.name}`;
const description = `The languages, frameworks and tools ${site.name} uses to build web apps.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/stack" },
  openGraph: { type: "website", siteName: site.name, locale: "en_US", title, description, url: "/stack", images: ["/opengraph-image"] },
};

export default function Page() {
  return <PortfolioPage initialSection="tech-stack" />;
}
