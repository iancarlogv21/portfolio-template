// Catches the slips that are easy to make while filling in data/: a picture that isn't there, a logo name
// with a typo, two posts with the same address.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { blogs } from "@/data/blogs";
import { certCategories, featuredCert, highlightedCerts, totalCerts } from "@/data/certifications";
import { timeline } from "@/data/experience";
import { services, stackChips } from "@/data/home";
import { captureSrcSet, portfolioItems, projectCategories, smallSrcSet } from "@/data/projects";
import { recommendations } from "@/data/recommendations";
import { site, siteTitle } from "@/data/site";
import { techCategories } from "@/data/tech-stack";

const isLink = (url: string) => /^https?:\/\/\S+$/.test(url) && URL.canParse(url);
const repeated = (list: string[]) => list.filter((x, i) => list.indexOf(x) !== i);
/** Files in /public that a data file names but that aren't there. Addresses of other sites are left alone. */
const missing = (files: (string | undefined)[]) =>
  files.filter((f) => f?.startsWith("/") && !existsSync(join(process.cwd(), "public", f)));
const srcSetFiles = (srcSet?: string) => srcSet?.split(", ").map((s) => s.split(" ")[0]) ?? [];

const techNames = techCategories.flatMap((c) => c.items.map((i) => i.name));

describe("data/site.ts", () => {
  test("the address is complete and matches the domain", () => {
    expect(isLink(site.url)).toBe(true);
    expect(site.url.endsWith("/"), "no slash at the end").toBe(false);
    expect(new URL(site.url).host).toBe(site.domain);
  });

  test("the email and the links work", () => {
    expect(site.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    expect(site.links.filter((l) => !l.label || !isLink(l.href))).toEqual([]);
    if (site.credly) expect(isLink(site.credly)).toBe(true);
  });

  test("the photo is in /public", () => {
    expect(missing([site.photo])).toEqual([]);
  });

  test("page titles have the name and the role", () => {
    expect(siteTitle).toContain(site.name);
    expect(siteTitle).toContain(site.role);
  });
});

describe("data/projects.ts", () => {
  test("every id is used once", () => {
    expect(repeated(portfolioItems.map((p) => p.id))).toEqual([]);
  });

  test.each(portfolioItems.map((p) => [p.id, p] as const))("%s is complete", (_, p) => {
    expect(p.title && p.tag && p.desc).toBeTruthy();
    expect(isLink(p.link)).toBe(true);
    if (p.repo) expect(isLink(p.repo)).toBe(true);
    expect(projectCategories.map((c) => c.id)).toContain(p.category);
    expect(p.stack.filter((s) => !techNames.includes(s)), "not in data/tech-stack.ts").toEqual([]);
    if (p.card) expect(p.card.features).toHaveLength(3);
  });

  test.each(portfolioItems.map((p) => [p.id, p] as const))("%s has all its pictures", (_, p) => {
    const files = [p.src, p.icon, p.phoneVideo, p.desktopVideo, p.demoVideo, p.demoPoster, p.phoneScreen?.src, p.desktopScreen?.src];
    files.push(p.intro?.desktop, p.intro?.mobile, ...(p.gallery ?? []).map((g) => g.src));
    for (const screen of [p.phoneScreen, p.desktopScreen]) if (screen) files.push(...srcSetFiles(captureSrcSet(screen)));
    if (!p.phoneScreen && !p.gallery) files.push(...srcSetFiles(smallSrcSet(p.src)));
    expect(missing(files), "not in /public").toEqual([]);
  });

  test("at least one project has a card for the home page", () => {
    expect(portfolioItems.some((p) => p.card)).toBe(true);
  });
});

describe("data/certifications.ts", () => {
  const all = [featuredCert, ...certCategories.flatMap((c) => c.certs)];

  test("every id is used once, and the total is right", () => {
    expect(repeated(all.map((c) => c.id))).toEqual([]);
    expect(totalCerts).toBe(all.length);
  });

  test("each one opens something", () => {
    expect(all.filter((c) => !isLink(c.link) && !c.pdf).map((c) => c.id)).toEqual([]);
    expect(missing(all.map((c) => c.pdf)), "not in /public").toEqual([]);
  });

  test("the home page has three, all from the list", () => {
    expect(highlightedCerts).toHaveLength(3);
    expect(highlightedCerts.filter((c) => !all.includes(c))).toEqual([]);
  });

  test("only one group holds the featured certificate", () => {
    expect(certCategories.filter((c) => c.featured)).toHaveLength(1);
  });
});

describe("data/blogs.ts", () => {
  test("every address is used once and is plain", () => {
    expect(repeated(blogs.map((b) => b.slug))).toEqual([]);
    expect(blogs.filter((b) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(b.slug)).map((b) => b.slug)).toEqual([]);
  });

  test("posts are newest first", () => {
    const times = blogs.map((b) => Date.parse(`1 ${b.date}`));
    expect(times.every(Number.isFinite), 'dates look like "Jan 2026"').toBe(true);
    expect(times).toEqual([...times].sort((a, b) => b - a));
  });

  test("each has a text, a picture and one to three topics; at most one leads", () => {
    for (const b of blogs) {
      expect(b.title && b.snippet && b.content.trim(), b.slug).toBeTruthy();
      expect(b.topics.length, b.slug).toBeGreaterThan(0);
      expect(b.topics.length, b.slug).toBeLessThanOrEqual(3);
      expect(b.image.startsWith("/") || isLink(b.image), b.slug).toBe(true);
    }
    expect(missing(blogs.map((b) => b.image)), "not in /public").toEqual([]);
    expect(blogs.filter((b) => b.lead).length).toBeLessThanOrEqual(1);
  });
});

describe("the other lists", () => {
  test("experience: every id is used once, years are years", () => {
    expect(repeated(timeline.map((t) => t.id))).toEqual([]);
    expect(timeline.filter((t) => !/^\d{4}/.test(t.year)).map((t) => t.id)).toEqual([]);
  });

  test("recommendations: each has a name, a role, initials and a text", () => {
    expect(recommendations.length).toBeGreaterThan(0);
    expect(recommendations.filter((r) => !r.name || !r.role || !r.text || !/^\p{L}{1,3}$/u.test(r.initials))).toEqual([]);
  });

  test("home: stack chips are real names, with a logo", () => {
    const logos = techCategories.flatMap((c) => c.items).filter((i) => i.path).map((i) => i.name);
    expect(stackChips.map(([name]) => name).filter((n) => !logos.includes(n))).toEqual([]);
    expect(services.filter((s) => !s.Icon || !s.name || !s.tools)).toEqual([]);
  });

  test("stack: every name is used once", () => {
    expect(repeated(techNames)).toEqual([]);
  });
});
