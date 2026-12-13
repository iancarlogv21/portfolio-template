# Portfolio Template

A developer portfolio built with Next.js, TypeScript, Tailwind CSS and Framer Motion. It is monochrome, works in light and dark mode, and is tuned to scroll smoothly on phones.

It comes with sample content. Replace it with your own and the site is yours.

## Features

- A one-page home with a hero, projects, certifications, experience, stack, blog and recommendations
- A page for each section (`/projects`, `/certifications`, `/stack`, `/experience`, `/recommendations`, `/blog`) that search engines can index
- Phone and desktop frames that scroll through full-page screenshots of your apps
- GitHub activity: a contribution graph, streaks and achievement badges, read from your public profile
- A light/dark/system theme switch with a circular reveal, plus subtle UI sounds that visitors can mute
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
| `data/site.ts` | Your name, role, email, links, location, time zone, GitHub username and photo. **Start here.** |
| `data/projects.ts` | Your projects. With `showcase: true`, a project gets the phone + desktop showcase; `featured: true` puts it beside the apps on the home page. |
| `data/certifications.ts` | The featured certificate, the three on the home page, and the full grouped list |
| `data/experience.ts` | Your timeline |
| `data/blogs.ts` | Blog posts |
| `data/recommendations.ts` | Quotes from people you've worked with |
| `data/tech-stack.ts` | Your stack, with brand logos from Simple Icons |
| `data/assistant-context.ts` | Extra facts for the AI assistant (the rest comes from the files above) |
| `components/WhatIDo.tsx` | The services you offer |
| `components/MomentsSection.tsx` | Your photos |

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

## Deploy

Push your copy to GitHub and import it at https://vercel.com/new. Then set `url` and `domain` in `data/site.ts` to your site's address.

## Tech

Next.js (App Router) · React · TypeScript · Tailwind CSS · Framer Motion · Supabase · Gemini · Vercel
