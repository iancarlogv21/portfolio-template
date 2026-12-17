// data/site.ts
// Who this portfolio belongs to. Change these values first: the name, links and contact details
// shown across the site (top bar, hero, page titles, link previews, the AI assistant) all come from here.

export const site = {
  /** Full name, shown in the top bar, hero and page titles. */
  name: "Your Name",
  /** What people call you; used in "Ask ___'s AI" and the community chat. */
  firstName: "Your Name",
  /** Job title, shown in the top bar, page titles and link previews. */
  role: "Full-Stack Developer",
  /** The site's address, without a trailing slash. */
  url: "https://example.com",
  /** The same address without https://, shown on the link preview image. */
  domain: "example.com",
  email: "you@example.com",
  /** Shown under your bio. */
  location: "Your City, Country",
  /** Region and country for search engines' structured data. */
  region: "Your Region",
  country: "PH",
  /** Time zone for the clock in the hero (an IANA name, e.g. "Asia/Manila", "America/New_York"). */
  timeZone: "Asia/Manila",
  /** School or degree line under the bio. */
  education: "BS Information Technology, Your University",
  /** The small badge above your name. */
  status: "Open to Full-Stack Roles",
  /** The short text under your name on the home page. */
  bio: "I'm a full-stack developer. I build modern web apps with Next.js and TypeScript. Say here what you enjoy making, in two sentences.",
  /** The last words of the home page, above the email button. A new line starts at each "\n". */
  closing: "Have something\nto build?",
  /** One or two sentences about you, for search engines and link previews. */
  description:
    "Your Name is a full-stack developer who builds modern web apps with Next.js, TypeScript and Supabase.",
  /** Your GitHub username: the GitHub activity section and its badges are read from this profile. */
  githubUsername: "octocat",
  /** Links shown under the bio (and listed for search engines). */
  links: [
    { label: "GitHub", href: "https://github.com/octocat" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/your-profile/" },
  ],
  /** Your Credly profile, if you have one (the certifications page links to it). Leave "" to hide. */
  credly: "",
  /** Words that rotate in "Currently working on ___". */
  buildingWords: ["a side project", "web apps"],
  /** Profile photo in /public (PNG or JPG), shown in the hero, the chat and the link preview image. */
  photo: "/placeholder/profile.png",
} as const;

/** Page title used across the site, e.g. "Your Name — Full-Stack Developer". */
export const siteTitle = `${site.name} — ${site.role}`;
