// app/blog/page.tsx
// Its own address for search results and sharing: the portfolio with the Blog panel open.
import type { Metadata } from "next";
import PortfolioPage from "@/components/PortfolioPage";
import { site } from "@/data/site";

const title = `Blog — ${site.name}`;
const description = `Posts by ${site.name} about building projects and learning.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/blog" },
  openGraph: { type: "website", siteName: site.name, locale: "en_US", title, description, url: "/blog", images: ["/opengraph-image"] },
};

export default function Page() {
  return <PortfolioPage initialSection="blogs" />;
}
