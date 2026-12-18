# Portfolio Template

[![Tests](https://github.com/iancarlogv21/portfolio-template/actions/workflows/tests.yml/badge.svg)](https://github.com/iancarlogv21/portfolio-template/actions/workflows/tests.yml)

A developer portfolio built with Next.js, TypeScript, Tailwind CSS and Framer Motion. It is monochrome, works in light and dark mode, and is tuned to scroll smoothly on phones.

![The home page on a computer in light and dark mode, and on a phone](docs/preview-2.webp)

It comes with sample content. Replace it with your own and the site is yours.

## Features

- A home page in one centred column: a short intro, projects, services, certifications, GitHub, stack, experience, blog and recommendations
- Project cards held like a hand of cards: click, drag, swipe or use the arrow keys
- One top bar on every page with your name and role, and a soft cross-fade between pages
- A page for each section (`/projects`, `/certifications`, `/stack`, `/experience`, `/recommendations`, `/blog`) that search engines can index
- Phone and desktop frames that scroll through full-page screenshots of your apps
- Your year on GitHub as dots (the more done in a day, the bigger the dot), the total and your achievement badges, read from your public profile
- A blog: the three newest posts on the home page with their pictures, and a reading progress bar on each post
- An email button that works everywhere: Gmail on computers, the email app on phones
- Light and dark mode: it follows the device until the visitor picks one, and changes with a circular reveal
- Subtle UI sounds that visitors can mute
- Optional: an "Ask AI" assistant (Gemini) that answers only from your portfolio data
- Optional: a live community chat with a visitor map (Supabase)
- A link preview image, a sitemap, robots.txt and structured data, all generated from your details

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Make it yours

Everything you need to edit is in `data/` and `public/`:

| File | What it holds |
| --- | --- |
| `data/site.ts` | Your name, role, bio, email, links, location, GitHub username and photo. **Start here.** Until you add a GitHub username, the GitHub section shows a sample year |
| `data/projects.ts` | Your projects. With a `card`, a project joins the hand of cards on the home page; with `showcase: true`, it is a large card on the Projects page. |
| `data/home.ts` | What you do, and the stack chips on the home page |
| `data/certifications.ts` | Your certificates, and which three are on the home page |
| `data/experience.ts` | Your timeline. The home page shows the first two entries and your school |
| `data/blogs.ts` | Blog posts, newest first. The home page shows the first three. A post without a picture gets a cover drawn with its title |
| `data/recommendations.ts` | Quotes from people you've worked with. The first one is on the home page |
| `data/tech-stack.ts` | Your stack, with brand logos from Simple Icons |
| `data/assistant-context.ts` | Extra facts for the AI assistant (the rest comes from the files above) |

The colours, sizes and spacing of the home page are in `components/home/home.css`, with the colours as variables at the top. The typeface is set in `components/home/font.ts`.

On computers the whole page is drawn at 80%, like a zoomed-out browser. To change that, edit `--zoom` at the end of `app/globals.css`.

Images:

- `public/placeholder/` holds the sample images. Replace them with your own and update the paths in `data/`.
- Project screenshots look best as full-page captures: 393px wide for phones and 1440px wide for desktops, saved as `.webp`. For card images, also save a 600px-wide copy with `-600` added to the name (`shop.webp` → `shop-600.webp`).
- Put certificate PDFs in `public/certificates/`.
- `public/icons/` holds the browser tab and home-screen icons. Replace them with your own, keeping the same sizes.

Images are cached by browsers for a week. When you replace one, save it under a new name.

## Optional features

Copy `.env.example` to `.env.local` and fill in what you want to use. On Vercel, add the same values under Project Settings → Environment Variables.

**Ask AI:** set `NEXT_PUBLIC_ASK_AI=on` and `GEMINI_API_KEY` (from https://aistudio.google.com/apikey).

**Community chat:** create a Supabase project, run `supabase/community-chat.sql` in its SQL editor, then set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SECRET_KEY`. Set `CHAT_OWNER_KEY` to a long random password, then sign in at `/owner` to chat under your own name and photo. The visitor map and city lookup are built for the Philippines.

Both stay hidden until they are set up.

## Tests

```bash
npm test                          # your data files and the plain functions, in a few seconds
npx playwright install chromium   # once: the browser for the next one
npm run build && npm run test:e2e # the whole site, on a computer and a phone
```

`npm test` also checks what you wrote in `data/`: a picture that isn't in `public/`, a misspelled logo name, two posts with the same address. GitHub runs all of them on every push (`.github/workflows/tests.yml`).

## Deploy

Push your copy to GitHub and import it at https://vercel.com/new. Then set `url` and `domain` in `data/site.ts` to your site's address.

## Tech

Next.js (App Router) · React · TypeScript · Tailwind CSS · Framer Motion · Supabase · Gemini · Vercel
