// app/certifications/page.tsx
// Its own address for search results and sharing: the portfolio with the Certifications panel open.
import type { Metadata } from "next";
import PortfolioPage from "@/components/PortfolioPage";
import { site } from "@/data/site";

const title = `Certifications — ${site.name}`;
const description = `Certificates earned by ${site.name}.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/certifications" },
  openGraph: { type: "website", siteName: site.name, locale: "en_US", title, description, url: "/certifications", images: ["/opengraph-image"] },
};

export default function Page() {
  return <PortfolioPage initialSection="certifications" />;
}
