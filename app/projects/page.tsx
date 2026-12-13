// app/projects/page.tsx
// Its own address for search results and sharing: the portfolio with the Projects panel open.
import type { Metadata } from "next";
import PortfolioPage from "@/components/PortfolioPage";
import { site } from "@/data/site";

const title = `Projects — ${site.name}`;
const description = `Web apps, tools and designs built by ${site.name}.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/projects" },
  openGraph: { type: "website", siteName: site.name, locale: "en_US", title, description, url: "/projects", images: ["/opengraph-image"] },
};

export default function Page() {
  return <PortfolioPage initialSection="projects" />;
}
