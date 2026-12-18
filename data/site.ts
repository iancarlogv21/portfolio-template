// Start here: your name, links and photo. Every page reads them from this file.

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
  /** Your GitHub username, e.g. "octocat". Until it is set, the GitHub section shows a sample year. */
  githubUsername: "",
  /** Links shown under your bio. */
  links: [
    { label: "GitHub", href: "https://github.com/octocat" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/your-profile/" },
  ],
  /** Your Credly profile. Leave "" to hide the link. */
  credly: "",
  /** Your photo in public/, as PNG or JPG. */
  photo: "/placeholder/portrait.png",
} as const;

/** Page title used across the site, e.g. "Your Name — Full-Stack Developer". */
export const siteTitle = `${site.name} — ${site.role}`;
