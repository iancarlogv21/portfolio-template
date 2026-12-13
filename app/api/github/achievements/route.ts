// app/api/github/achievements/route.ts
// Reads the achievement badges (Pull Shark, YOLO, Quickdraw…) from the owner's public GitHub profile
// (the username is set in data/site.ts).
// GitHub has no API for achievements, so this reads the public profile page. The answer is cached
// by Vercel for an hour, so a new badge shows up on its own within about an hour.

import { site } from "@/data/site";

export const runtime = "nodejs";

const USERNAME = site.githubUsername;

export type Achievement = { slug: string; name: string; image: string; tier: number | null };

export async function GET() {
  let achievements: Achievement[] = [];
  try {
    const res = await fetch(`https://github.com/${USERNAME}?tab=achievements`, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; portfolio-site)", Accept: "text/html" },
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (res.ok) achievements = parse(await res.text());
  } catch {
    // GitHub unreachable: the section just leaves the badges out
  }
  return Response.json(
    { achievements },
    { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } }
  );
}

function parse(html: string): Achievement[] {
  const found = new Map<string, Achievement>();
  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    const tag = m[0];
    const name = tag.match(/alt="Achievement: ([^"]+)"/)?.[1];
    const image = tag.match(/src="(https:\/\/github\.githubassets\.com\/[^"]+)"/)?.[1];
    if (!name || !image) continue;
    const slug = image.match(/assets\/([a-z0-9-]+?)-default/)?.[1] ?? name.toLowerCase().replace(/\W+/g, "-");
    // Tiered badges (Pull Shark x2, x3…) carry a small label right after the image
    const after = html.slice((m.index ?? 0) + tag.length, (m.index ?? 0) + tag.length + 600);
    const tier = Number(after.match(/achievement-tier-label[^>]*>\s*x(\d)/)?.[1]) || null;
    const prev = found.get(slug);
    if (!prev || (tier && !prev.tier)) found.set(slug, { slug, name: decode(name), image, tier });
  }
  return [...found.values()].slice(0, 12);
}

function decode(s: string) {
  return s.replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"');
}
