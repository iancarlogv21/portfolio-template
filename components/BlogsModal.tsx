// components/BlogsModal.tsx
"use client";

import React, { useState } from "react";
import { ArrowLeft, LayoutGrid, LayoutList } from "lucide-react";
import { blogs, type BlogPost } from "@/data/blogs";
import { site } from "@/data/site";
import { playSound } from "@/utils/sound";
import { turnPage } from "@/utils/turnPage";
import PageBackdrop from "./PageBackdrop";

interface BlogsModalProps {
  isOpen?: boolean;
  /** Opens straight on this post (from the home page). */
  initialSlug?: string | null;
  onClose?: () => void;
}

const small = "font-mono text-[11px] text-zinc-500 dark:text-zinc-400";
const label = "font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400";

/** A post's photo in black and white, in the size it is shown at. */
function Photo({ post, width, className }: { post: BlogPost; width: number; className: string }) {
  const at = (w: number) => post.image.replace(/([?&]w=)\d+/, `$1${w}`);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={at(width)}
      srcSet={post.image.includes("w=") ? `${at(width)} 1x, ${at(width * 2)} 2x` : undefined}
      alt=""
      decoding="async"
      className={`block w-full bg-zinc-100 object-cover grayscale dark:bg-zinc-900 ${className}`}
    />
  );
}

function Topics({ post }: { post: BlogPost }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {post.topics.map((t) => (
        <li
          key={t}
          className="rounded-full border border-zinc-200 bg-white px-2.5 py-0.5 text-[11px] text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
        >
          {t}
        </li>
      ))}
    </ul>
  );
}

export default function BlogsModal({ isOpen, initialSlug = null }: BlogsModalProps) {
  const [isGrid, setIsGrid] = useState(false);
  const [slug, setSlug] = useState<string | null>(initialSlug);

  if (!isOpen) return null;

  const index = blogs.findIndex((b) => b.slug === slug);
  const open = (next: string | null) => {
    playSound("click");
    turnPage(() => setSlug(next));
  };

  return (
    <div className="section-page">
      <PageBackdrop />
      {/* A new box for every post, so each one opens at its top */}
      <div key={slug ?? "list"} data-page-scroll className="relative flex-1 overflow-y-auto overscroll-contain px-6 pb-24 pt-8 md:pt-12">
        <div className="page-column">
          {index >= 0 ? (
            <Post index={index} onOpen={open} />
          ) : (
            <List isGrid={isGrid} onGrid={setIsGrid} onOpen={open} />
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- All posts: the newest one large, the rest below it ---------- */

function List({ isGrid, onGrid, onOpen }: { isGrid: boolean; onGrid: (grid: boolean) => void; onOpen: (slug: string) => void }) {
  const [latest, ...rest] = blogs;
  const views = [
    { grid: false, title: "List view", Icon: LayoutList },
    { grid: true, title: "Grid view", Icon: LayoutGrid },
  ];

  return (
    <>
      <header>
        <span className={label}>Archive · {String(blogs.length).padStart(2, "0")} posts</span>
        <h1 className="font-mono text-xl font-bold text-zinc-900 dark:text-zinc-100">blog</h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
          Thoughts, tutorials, and notes on full-stack development, software engineering, and building things.
        </p>
      </header>

      <button
        type="button"
        onClick={() => onOpen(latest.slug)}
        className="group mt-8 grid w-full cursor-pointer overflow-hidden rounded-2xl border border-zinc-200 bg-white text-left transition-colors hover:border-zinc-400 md:grid-cols-[1.1fr_1fr] dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600"
      >
        <Photo post={latest} width={640} className="h-52 md:h-full md:min-h-[300px]" />
        <span className="flex flex-col p-6 md:p-8">
          <span className={small}>
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">Latest</span>, {latest.date}
          </span>
          <span className="mt-3 block text-balance text-2xl font-bold leading-tight tracking-tight text-zinc-900 dark:text-zinc-100">
            {latest.title}
          </span>
          <span className="mt-3 block text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{latest.snippet}</span>
          <span className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
            <Topics post={latest} />
            <span className={small}>{latest.readTime} read</span>
          </span>
        </span>
      </button>

      {rest.length > 0 && (
        <>
          <div className="mt-12 flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
            <h2 className={label}>Earlier posts</h2>
            <div className="hidden gap-1 md:flex">
              {views.map(({ grid, title, Icon }) => (
                <button
                  key={title}
                  type="button"
                  title={title}
                  aria-label={title}
                  aria-pressed={isGrid === grid}
                  onClick={() => {
                    playSound("click");
                    onGrid(grid);
                  }}
                  className={`cursor-pointer rounded-md p-1.5 transition-colors ${
                    isGrid === grid
                      ? "bg-zinc-200/70 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
                      : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>

          <div className={isGrid ? "grid gap-x-6 gap-y-10 pt-6 md:grid-cols-2" : "divide-y divide-zinc-200 dark:divide-zinc-800"}>
            {rest.map((post) => (
              <button
                key={post.slug}
                type="button"
                onClick={() => onOpen(post.slug)}
                className={`group block w-full cursor-pointer text-left ${isGrid ? "" : "py-6 md:grid md:grid-cols-[210px_1fr] md:gap-7"}`}
              >
                <Photo post={post} width={420} className={`rounded-xl ${isGrid ? "h-52" : "h-44 md:h-[136px]"}`} />
                <span className={`flex flex-col ${isGrid ? "pt-4" : "pt-4 md:pt-0"}`}>
                  <span className={small}>
                    {post.date}, {post.readTime} read
                  </span>
                  <span className="mt-1.5 block text-lg font-bold leading-snug tracking-tight text-zinc-800 transition-colors group-hover:text-black dark:text-zinc-200 dark:group-hover:text-white">
                    {post.title}
                  </span>
                  <span className="mt-1.5 block text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400">{post.snippet}</span>
                  <span className="mt-3 block">
                    <Topics post={post} />
                  </span>
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </>
  );
}

/* ---------- One post ---------- */

function Post({ index, onOpen }: { index: number; onOpen: (slug: string | null) => void }) {
  const post = blogs[index];
  const [first, ...body] = post.content.split(/\n\s*\n/);
  // The next older post, then the one after it; the list starts over at its end
  const more = [1, 2].map((n) => blogs[(index + n) % blogs.length]).filter((p, i, all) => p !== post && all.indexOf(p) === i);

  return (
    <article>
      <button
        type="button"
        onClick={() => onOpen(null)}
        className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Blog
      </button>

      <h1 className="mt-6 max-w-[22ch] text-balance text-3xl font-bold leading-[1.1] tracking-tight text-zinc-900 md:text-[44px] dark:text-zinc-100">
        {post.title}
      </h1>
      <div className="mt-5 flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={site.photo} alt="" width={36} height={36} className="h-9 w-9 rounded-full object-cover grayscale" />
        <div>
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{site.name}</p>
          <p className={small}>
            {post.date}, {post.readTime} read
          </p>
        </div>
      </div>

      <Photo post={post} width={900} className="mt-8 h-56 rounded-2xl md:h-[380px]" />

      <div className="mt-8 grid gap-8 md:mt-10 md:grid-cols-[210px_1fr] md:gap-12">
        <aside className="space-y-7 md:sticky md:top-0 md:self-start">
          {post.points && (
            <div>
              <h2 className={label}>In short</h2>
              <ul className="mt-3 space-y-3">
                {post.points.map((p) => (
                  <li key={p} className="border-l-2 border-zinc-300 pl-3 text-[13px] leading-snug text-zinc-700 dark:border-zinc-700 dark:text-zinc-300">
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <h2 className={label}>Topics</h2>
            <div className="mt-3">
              <Topics post={post} />
            </div>
          </div>
        </aside>

        <div className="max-w-[62ch] space-y-5 text-[15px] leading-[1.75] text-zinc-700 md:text-base md:leading-[1.8] dark:text-zinc-300">
          <p className="text-lg leading-relaxed text-zinc-900 md:text-xl md:leading-relaxed dark:text-zinc-100">{first}</p>
          {body.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </div>

      {more.length > 0 && (
        <nav aria-label="More posts" className="mt-14 border-t border-zinc-200 pt-6 dark:border-zinc-800">
          <div className="flex items-center justify-between">
            <h2 className={label}>Read next</h2>
            <button
              type="button"
              onClick={() => onOpen(null)}
              className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              All posts
            </button>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {more.map((p) => (
              <button
                key={p.slug}
                type="button"
                onClick={() => onOpen(p.slug)}
                className="grid w-full cursor-pointer grid-cols-[104px_1fr] items-center gap-4 rounded-2xl border border-zinc-200 bg-white p-3 text-left transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600"
              >
                <Photo post={p} width={210} className="h-20 rounded-lg" />
                <span>
                  <span className="block text-sm font-bold leading-snug tracking-tight text-zinc-900 dark:text-zinc-100">{p.title}</span>
                  <span className={`mt-1 block ${small}`}>
                    {p.date}, {p.readTime} read
                  </span>
                </span>
              </button>
            ))}
          </div>
        </nav>
      )}
    </article>
  );
}
