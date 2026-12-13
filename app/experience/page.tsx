// app/experience/page.tsx
// Its own address for search results and sharing: the portfolio with the Experience panel open.
import type { Metadata } from "next";
import PortfolioPage from "@/components/PortfolioPage";
import { site } from "@/data/site";

const title = `Experience — ${site.name}`;
const description = `Experience of ${site.name}, a ${site.role.toLowerCase()}.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/experience" },
  openGraph: { type: "website", siteName: site.name, locale: "en_US", title, description, url: "/experience", images: ["/opengraph-image"] },
};

export default function Page() {
  return <PortfolioPage initialSection="experience" />;
}
