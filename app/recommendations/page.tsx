// app/recommendations/page.tsx
// Its own address for search results and sharing: the portfolio with the Recommendations panel open.
import type { Metadata } from "next";
import PortfolioPage from "@/components/PortfolioPage";
import { site } from "@/data/site";

const title = `Recommendations — ${site.name}`;
const description = `What people who have worked with ${site.name} say.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/recommendations" },
  openGraph: { type: "website", siteName: site.name, locale: "en_US", title, description, url: "/recommendations", images: ["/opengraph-image"] },
};

export default function Page() {
  return <PortfolioPage initialSection="recommendations" />;
}
