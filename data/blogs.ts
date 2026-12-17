// data/blogs.ts
/*
 * To add a post: copy one of the blocks below to the TOP of the list (newest first) and fill it in.
 * The home page, the Blog page and the AI assistant all read this list, so nothing else needs changing.
 */
export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  readTime: string;
  image: string;
  snippet: string;
  /** One to three short subjects. */
  topics: string[];
  /** "In short": the main points, shown beside the post. Optional. */
  points?: string[];
  /** The big story in the middle of the home page's newspaper (one post only). */
  lead?: boolean;
  /** An empty line starts a new paragraph. */
  content: string;
}

// The samples explain how to use this template. Replace them with your own posts.
export const blogs: BlogPost[] = [
  {
    slug: "choosing-projects",
    title: "Choosing Which Projects to Show",
    date: "Mar 2026",
    readTime: "2 min",
    image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=600&auto=format&fit=crop",
    snippet: "Three good projects say more than ten unfinished ones. A short guide to picking them.",
    topics: ["Projects", "Writing"],
    points: ["Pick work you can explain in one line.", "Show what changed because of it.", "Leave out what you would not build again."],
    content: `Visitors spend a minute or two here, so start with the work you would gladly talk about for an hour. A project with a live link, a clear purpose and one interesting problem is worth more than a long list.

Write one line for each: what it is and who it is for. If that line is hard to write, the project may not be ready to show yet.

On the details page there is room for the rest: the problem, what you built and the result. Numbers help, but an honest sentence about what people did with it works too.

Old coursework can go at the bottom of the Projects page or come off the list. Nobody misses what they never saw.`,
  },
  {
    slug: "make-this-portfolio-yours",
    title: "Make This Portfolio Yours",
    date: "Feb 2026",
    readTime: "3 min",
    image: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?q=80&w=600&auto=format&fit=crop",
    snippet: "Where to change the name, the photo, the projects and everything else in this template.",
    topics: ["Guide", "Setup"],
    points: ["Start with data/site.ts.", "Every list on the site is one file in data/.", "Pictures go in public/."],
    lead: true,
    content: `Everything you read on this site comes from a few files in the data folder. You can make the whole portfolio yours without touching a component.

Start with data/site.ts. It holds your name, role, email, links and photo, and the top bar, the page titles, the link preview and the assistant all read it. Save the file and the page changes right away.

Next, open data/projects.ts. Each project is one block of plain text. Give a project a card and it joins the hand of cards on the home page; give it screenshots and its details page shows them inside a phone and a desktop window.

The other files work the same way: experience, certifications, recommendations, the stack and this blog. Copy a block, change the words, and remove the samples you no longer need.

Pictures go in the public folder. Browsers keep them for a week, so when you replace one, save it under a new name.

When it looks right, push it to GitHub, import it on Vercel, and set the address in data/site.ts. The sitemap and the link previews follow by themselves.`,
  },
  {
    slug: "full-page-screenshots",
    title: "Taking Full-Page Screenshots",
    date: "Jan 2026",
    readTime: "2 min",
    image: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=600&auto=format&fit=crop",
    snippet: "How to capture a whole page for the phone and desktop frames.",
    topics: ["Projects", "Images"],
    points: ["Phones: 393px wide.", "Desktops: 1440px wide.", "Save them as .webp."],
    content: `The frames on a project's page scroll through one tall picture of the whole page, so one screenshot each is enough.

In Chrome, open the developer tools, switch to a phone size 393px wide, then run "Capture full size screenshot" from the command menu. Do it again at 1440px for the desktop window.

Save both as .webp to keep the page fast, put them in the public folder, and write their width and height in data/projects.ts.`,
  },
  {
    slug: "turning-on-the-extras",
    title: "Turning On the Extras",
    date: "Dec 2025",
    readTime: "2 min",
    image: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?q=80&w=600&auto=format&fit=crop",
    snippet: "The AI assistant and the community chat stay hidden until you add their keys.",
    topics: ["Setup", "AI"],
    points: ["Copy .env.example to .env.local.", "Each extra works on its own."],
    content: `Two parts of this site are optional: an assistant that answers questions about your work, and a small live chat for visitors. Both stay hidden until you set them up.

Copy .env.example to .env.local and fill in the keys for the one you want. The README lists where to get each key. On Vercel, add the same values in the project's settings.

The assistant answers only from your data files. If something is not written there, it says so instead of guessing.`,
  },
];
