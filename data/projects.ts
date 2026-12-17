// data/projects.ts
// Single source for every project (home section, all-projects grid, detail panel).
// Replace the samples with your own projects; screenshots go in /public (see README).

import {
  Bell,
  CalendarCheck,
  ChartColumn,
  FileText,
  Languages,
  LayoutGrid,
  MessageCircle,
  Package,
  Palette,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Terminal,
  Users,
  type LucideIcon,
} from "lucide-react";

export type ProjectCategory =
  | "websites-apps"
  | "funnels-pages"
  | "automation-ai"
  | "console-application"
  | "design"
  | "ecommerce-posters";

/** The project's card in the fan of cards on the home page. */
export type ProjectCard = {
  /** Who it is for, under the name. */
  audience: string;
  /** Three features: an icon (https://lucide.dev/icons) and two short lines each. */
  features: [icon: LucideIcon, line1: string, line2: string][];
};

export type ProjectStatus = "in-progress" | "live" | "open-source";

export type GallerySlide = {
  src: string;
  /** Module name shown on the preview, e.g. "Admin · Operations view". */
  label: string;
  /** Text shown in the browser address bar for this slide. */
  path: string;
  /** Tall full-page image: scroll down through it while the slide is shown. */
  pan?: boolean;
  /** Seconds this slide stays on screen (default 3.5). */
  seconds?: number;
};

/** A full-page screenshot and its pixel size. */
export type ScreenCapture = {
  src: string;
  width: number;
  height: number;
  /** Smaller copies (same name + "-300" / "-450"), so the phone screens stay crisp at 100% zoom. */
  responsive?: boolean;
  /** A 720px-wide copy (same name + "-720") for desktop windows on regular (non-retina) screens. */
  wide?: boolean;
};

export interface ProjectItem {
  id: string;
  title: string;
  /** Year it was built (or is being built), shown beside the tag. */
  year?: string;
  /** Who built it, e.g. "Solo" or "Team of 4". */
  role?: string;
  /** Short name for the Projects list when the title is long (the full title shows in details). */
  name?: string;
  tag: string;
  /** Has AI features: shows an "AI" badge beside the status. */
  ai?: boolean;
  category: ProjectCategory;
  desc: string;
  /** One short line for the Projects list (the full `desc` is on the details page). */
  summary?: string;
  /** Screenshot. Tall full-page captures get a scroll preview. */
  src: string;
  link: string;
  /** Shown in the browser frame instead of the real address (the link itself stays the same). */
  displayUrl?: string;
  /** Optional full-page mobile screenshot (393px-wide capture), scrolled inside a phone frame instead of `src`. */
  phoneScreen?: ScreenCapture;
  /** Optional screen recording for the phone (plays instead of scrolling `phoneScreen`). */
  phoneVideo?: string;
  /** Optional full-page desktop screenshot, scrolled in the device showcase. */
  desktopScreen?: ScreenCapture;
  /** Optional screen recording for the desktop window (short, silent, loops). */
  desktopVideo?: string;
  /**
   * Short silent intro that fills the whole device showcase instead of a desktop window.
   * Wide screens show `desktop` behind the phone (which keeps scrolling `phoneScreen`); phones show `mobile` on its own.
   */
  intro?: { desktop: string; mobile: string };
  /** Optional full product demo (with sound), opened from a "Watch demo" button. */
  demoVideo?: string;
  /** Still frame shown before the demo video plays. */
  demoPoster?: string;
  /** Square icon (the app's or project's own logo), shown on the Projects page and its details. */
  icon?: string;
  /** "Add to home screen" steps per phone, shown in the details panel. */
  installSteps?: { device: string; browser: string; steps: string[] }[];
  /** Gets its own large device showcase (home page and All Projects) instead of a grid card. */
  showcase?: boolean;
  /** Optional module slideshow shown in the preview instead of `src`. */
  gallery?: GallerySlide[];
  /** What `link` points to: a live site or a code repository. */
  linkType: "live" | "repo";
  /** Optional second link to the source code. */
  repo?: string;
  status: ProjectStatus;
  /** Names from data/tech-stack.ts, shown as logos. */
  stack: string[];
  /** Shown as a large tile in the all-projects grid. */
  featured?: boolean;
  /** Gives the project a card on the home page. Five look best; any number works. */
  card?: ProjectCard;
  /** Key features, shown as a checklist in the details panel. */
  highlights?: string[];
  /** Optional "Problem → What I built → Result" lines for the detail panel. */
  caseStudy?: { problem: string; built: string; result: string };
}

export const projectStatusLabel: Record<ProjectStatus, string> = {
  "in-progress": "In progress",
  live: "Live",
  "open-source": "Open source",
};

export const projectCategories: { id: "all" | ProjectCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "websites-apps", label: "Websites & Apps" },
  { id: "console-application", label: "Console Apps" },
  { id: "design", label: "Design" },
];

export const portfolioItems: ProjectItem[] = [
  // Projects with a `card` are in the fan of cards on the home page, in this order.
  // On the Projects page, `showcase: true` gets the large phone + desktop showcase; the rest are listed below.
  {
    id: "project-one",
    icon: "/placeholder/icon-one.svg",
    card: {
      audience: "for students",
      features: [
        [Smartphone, "Works on", "any phone"],
        [Bell, "Reminders", "that help"],
        [ChartColumn, "Progress", "at a glance"],
      ],
    },
    year: "2026",
    role: "Solo",
    title: "Project One",
    tag: "Web App",
    category: "websites-apps",
    desc: "A short description of your first project: what it is, who it is for, and what it does.",
    summary: "One line about Project One.",
    src: "/placeholder/app-mobile.webp",
    // Full-page screenshots: a 393px-wide phone capture and a 1440px-wide desktop capture
    phoneScreen: { src: "/placeholder/app-mobile.webp", width: 590, height: 2400 },
    desktopScreen: { src: "/placeholder/app-desktop.webp", width: 1440, height: 2400 },
    showcase: true,
    link: "https://example.com",
    displayUrl: "example.com",
    linkType: "live",
    status: "live",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Supabase"],
    highlights: [
      "A key feature, in one short line",
      "Another thing it does well",
      "What makes it different",
    ],
    caseStudy: {
      problem: "The problem this project solves, and for whom.",
      built: "What you built and how, in a sentence or two.",
      result: "What changed because of it: users, numbers, feedback.",
    },
  },
  {
    id: "project-two",
    icon: "/placeholder/icon-two.svg",
    card: {
      audience: "for small businesses",
      features: [
        [CalendarCheck, "Takes", "bookings"],
        [MessageCircle, "Answers", "customers"],
        [Languages, "Speaks two", "languages"],
      ],
    },
    year: "2026",
    role: "Solo",
    title: "Project Two",
    tag: "Mobile Web App",
    category: "websites-apps",
    desc: "A short description of your second project.",
    summary: "One line about Project Two.",
    src: "/placeholder/app-mobile.webp",
    // Full-page screenshots: a 393px-wide phone capture and a 1440px-wide desktop capture
    phoneScreen: { src: "/placeholder/app-mobile.webp", width: 590, height: 2400 },
    desktopScreen: { src: "/placeholder/app-desktop.webp", width: 1440, height: 2400 },
    showcase: true,
    link: "https://example.com",
    displayUrl: "example.com",
    linkType: "live",
    status: "live",
    stack: ["React.js", "Node.js", "MongoDB & NoSQL"],
    highlights: [
      "A key feature, in one short line",
      "Another thing it does well",
      "What makes it different",
    ],
    caseStudy: {
      problem: "The problem this project solves, and for whom.",
      built: "What you built and how, in a sentence or two.",
      result: "What changed because of it: users, numbers, feedback.",
    },
  },
  {
    id: "project-three",
    icon: "/placeholder/icon-three.svg",
    card: {
      audience: "for busy teams",
      features: [
        [Sparkles, "AI writes", "the first draft"],
        [FileText, "Reads your", "documents"],
        [ShieldCheck, "Keeps data", "private"],
      ],
    },
    year: "2026",
    role: "Solo",
    title: "Project Three",
    tag: "AI Tool",
    category: "websites-apps",
    desc: "A short description of your third project.",
    summary: "One line about Project Three.",
    src: "/placeholder/app-mobile.webp",
    // Full-page screenshots: a 393px-wide phone capture and a 1440px-wide desktop capture
    phoneScreen: { src: "/placeholder/app-mobile.webp", width: 590, height: 2400 },
    desktopScreen: { src: "/placeholder/app-desktop.webp", width: 1440, height: 2400 },
    showcase: true,
    link: "https://example.com",
    displayUrl: "example.com",
    linkType: "live",
    status: "live",
    stack: ["Next.js", "Gemini", "Vercel"],
    highlights: [
      "A key feature, in one short line",
      "Another thing it does well",
      "What makes it different",
    ],
    caseStudy: {
      problem: "The problem this project solves, and for whom.",
      built: "What you built and how, in a sentence or two.",
      result: "What changed because of it: users, numbers, feedback.",
    },
  },
  {
    id: "website-sample",
    icon: "/placeholder/icon-four.svg",
    card: {
      audience: "for shops and their staff",
      features: [
        [Users, "A login for", "every role"],
        [Package, "Stock and", "orders"],
        [LayoutGrid, "One clear", "dashboard"],
      ],
    },
    year: "2025",
    role: "Team of 3",
    title: "Sample Website",
    tag: "Website",
    category: "websites-apps",
    desc: "A website or system you built.",
    summary: "A website or system you built with a team.",
    src: "/placeholder/project.webp",
    link: "https://example.com",
    linkType: "live",
    status: "live",
    stack: ["Laravel", "MySQL", "Tailwind CSS"],
  },
  // Design
  {
    id: "design-sample",
    year: "2025",
    title: "Sample Design",
    tag: "Poster",
    category: "design",
    desc: "A design piece: posters, brand visuals or a landing page layout.",
    src: "/placeholder/design.webp",
    link: "https://example.com",
    linkType: "live",
    status: "live",
    stack: ["Figma"],
  },
  // Console Apps
  {
    id: "cli-sample",
    icon: "/placeholder/icon-five.svg",
    card: {
      audience: "for developers",
      features: [
        [Terminal, "One simple", "command"],
        [Search, "Finds what", "you missed"],
        [Palette, "Easy to read", "output"],
      ],
    },
    year: "2025",
    title: "Sample CLI Tool",
    tag: "Command-line tool",
    category: "console-application",
    desc: "A command-line tool or script, linked to its repository.",
    summary: "A small tool that runs in the terminal.",
    role: "Solo",
    src: "/placeholder/project.webp",
    link: "https://github.com/octocat/Hello-World",
    linkType: "repo",
    status: "open-source",
    stack: ["Python"],
  },
];

/**
 * srcSet pairing a card/slide image with its 600px copy (same name, "-600.webp"),
 * so small cards decode a quarter of the pixels. Use with sizes="auto" on lazy images.
 */
export function smallSrcSet(src: string) {
  return `${src.replace(/\.(webp|png|jpe?g)$/, "-600.webp")} 600w, ${src} 1400w`;
}

/** srcSet for a capture with smaller copies, or undefined. */
export function captureSrcSet(c: ScreenCapture) {
  const base = c.src.replace(/\.webp$/, "");
  if (c.wide) return `${base}-720.webp 720w, ${c.src} ${c.width}w`;
  if (!c.responsive) return undefined;
  return `${base}-300.webp 300w, ${base}-450.webp 450w, ${c.src} ${c.width}w`;
}
