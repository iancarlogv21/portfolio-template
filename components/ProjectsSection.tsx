// components/ProjectsSection.tsx
"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { reveal } from "@/lib/reveal";
import { ArrowRight, ArrowUpRight, Code2, Globe } from "lucide-react";
import SectionLabel from "./SectionLabel";
import { AiBadge, BrowserPreview, StackLogos, StatusBadge, useMediaQuery } from "./ProjectCards";
import ProjectDrawer from "./ProjectDrawer";
import AppTrio from "./AppTrio";
import DeviceShowcase from "./DeviceShowcase";
import { portfolioItems, type ProjectItem } from "@/data/projects";

interface ProjectsProps {
  onOpenAllProjects: () => void;
}

const ease = [0.22, 1, 0.36, 1] as const;

const featured = portfolioItems.find((p) => p.featured) ?? portfolioItems[0];
// The first three showcase apps, shown as three phones
const trio = portfolioItems.filter((p) => p.showcase && p.phoneScreen).slice(0, 3);
const designs = portfolioItems.filter((p) => p.category === "design");

/**
 * Large project showcase: the preview (browser frame or device showcase) above one slim info row.
 * `compact` is for two side by side: the info row stacks and the device showcase fills the preview height.
 */
export function FeaturedProject({
  project,
  onOpen,
  compact = false,
  reveal = true,
}: {
  project: ProjectItem;
  onOpen: () => void;
  compact?: boolean;
  /** Rise in on scroll. Off inside the project stage, which animates its own switches. */
  reveal?: boolean;
}) {
  return (
    <motion.article
      // Rises in as it scrolls into view, which also gives its media a moment to load
      initial={reveal ? { opacity: 0, transform: "translateY(40px)" } : false}
      whileInView={{ opacity: 1, transform: "translateY(0px)" }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.9, ease }}
      data-reveal=""
      className={`group ${compact ? "flex flex-col gap-3" : "space-y-3"}`}
    >
      {/* The browser frame is the card: no extra border or padding around it */}
      <div
        onClick={onOpen}
        className={`relative cursor-pointer rounded-2xl ${compact ? "" : "shadow-sm"}`}
      >
        {/* Hover shadow drawn once and faded in (animating box-shadow repaints the card every frame) */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 shadow-lg shadow-zinc-900/5 transition-opacity duration-300 group-hover:opacity-100 dark:shadow-black/30" />
        {project.showcase ? (
          <DeviceShowcase project={project} className={compact ? "lg:absolute lg:inset-0 lg:aspect-auto" : ""} />
        ) : (
          <BrowserPreview
            project={project}
            sizes="(min-width: 1024px) 1000px, 100vw"
            autoPlay
            bare={compact}
            // Same 16:10 shape as the screenshots, so every slide fits exactly
            className="aspect-[16/10]"
          />
        )}
      </div>

      {/* One slim row on desktop (identity left, actions right); stacked on phones */}
      <div className={`flex flex-col gap-3 ${compact ? "lg:gap-2.5" : "sm:flex-row sm:items-center sm:justify-between"}`}>
        <div className="flex min-w-0 items-center gap-2.5">
          <h3 className="truncate text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            {/* Title opens the details panel (keyboard users included) */}
            <button
              type="button"
              onClick={onOpen}
              className="cursor-pointer text-left"
            >
              {project.title}
            </button>
          </h3>
          <StatusBadge status={project.status} />
          {project.ai && <AiBadge />}
          <span className="hidden whitespace-nowrap font-mono text-[10px] uppercase tracking-widest text-zinc-500 sm:inline dark:text-zinc-400">
            {project.tag}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2 [&>a]:flex-1 [&>a]:justify-center [&>button]:flex-1 [&>button]:justify-center sm:[&>a]:flex-none sm:[&>button]:flex-none">
          <div className={`mr-1 hidden ${compact ? "" : "lg:block"}`}>
            <StackLogos stack={project.stack} max={5} />
          </div>
          <button
            type="button"
            onClick={onOpen}
            className="group/details inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3.5 py-2 font-mono text-[10px] uppercase tracking-wider text-zinc-900 transition hover:border-zinc-400 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-600 dark:hover:bg-zinc-800"
          >
            View details
            <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover/details:translate-x-0.5" />
          </button>
          <a
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            className="group/btn inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-3.5 py-2 font-mono text-[10px] uppercase tracking-wider text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            {project.linkType === "repo" ? <Code2 className="h-3.5 w-3.5" /> : <Globe className="h-3.5 w-3.5" />}
            {project.linkType === "repo" ? "Code" : "Live"}
            <ArrowUpRight className="h-3 w-3 transition-transform group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
          </a>
        </div>
      </div>
    </motion.article>
  );
}

/** 3D carousel of design work: the center design faces front and auto-previews its page. */
export function DesignCoverflow({ onOpen, compact = false }: { onOpen: (p: ProjectItem) => void; compact?: boolean }) {
  const [active, setActive] = useState(0);
  const isMobile = useMediaQuery("(max-width: 639px)");
  const n = designs.length;
  const go = (dir: number) => setActive((i) => (i + dir + n) % n);
  const current = designs[active];

  // Shortest signed distance from the active card (wraps around)
  const offsetOf = (i: number) => {
    let d = i - active;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  };

  const spread = isMobile ? 62 : 58; // % of card width
  const cardWidth = isMobile ? "78%" : compact ? "62%" : "56%";

  return (
    <div className="space-y-4">
      <h3 className={`font-mono text-[10px] uppercase tracking-widest text-zinc-500 ${compact ? "hidden" : ""} dark:text-zinc-400`}>
        Design work · {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
      </h3>

      {/* Stage */}
      <motion.div
        onPanEnd={(_, info) => {
          if (Math.abs(info.offset.x) > 50 && Math.abs(info.offset.x) > Math.abs(info.offset.y)) go(info.offset.x < 0 ? 1 : -1);
        }}
        className="relative touch-pan-y select-none"
        style={{ perspective: 1400, height: isMobile ? 240 : compact ? 300 : 360 }}
      >
        {designs.map((p, i) => {
          const d = offsetOf(i);
          const abs = Math.abs(d);
          const visible = abs <= 1 || (!isMobile && abs <= 2);
          return (
            <motion.div
              key={p.id}
              initial={false}
              animate={{
                x: `${d * spread}%`,
                rotateY: d === 0 ? 0 : d < 0 ? 38 : -38,
                scale: d === 0 ? 1 : abs === 1 ? 0.86 : 0.72,
                opacity: visible ? (abs === 2 ? 0.35 : 1) : 0,
              }}
              transition={{ type: "spring", stiffness: 220, damping: 28 }}
              style={{ width: cardWidth, zIndex: 10 - abs, left: "50%", marginLeft: `calc(${cardWidth} / -2)`, transformStyle: "preserve-3d" }}
              className={`absolute top-0 ${visible ? "" : "pointer-events-none"}`}
            >
              <button
                type="button"
                onClick={() => (d === 0 ? onOpen(p) : setActive(i))}
                aria-label={d === 0 ? `Open details for ${p.title}` : `Show ${p.title}`}
                tabIndex={visible ? 0 : -1}
                className={`block w-full cursor-pointer text-left transition-[filter] duration-300 ${d === 0 ? "" : "brightness-[0.92] hover:brightness-100"}`}
              >
                <BrowserPreview project={p} autoPlay={d === 0} autoOnTouch={false} sizes="(min-width: 640px) 580px, 80vw" className="aspect-[16/11]" />
              </button>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Caption for the center design */}
      <div className="flex flex-col items-center gap-3 text-center">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease }}
            className="space-y-1"
          >
            <p className="text-base font-bold tracking-tight text-zinc-900 dark:text-zinc-100">{current.title}</p>
            <p className="mx-auto max-w-md text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">{current.desc}</p>
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center gap-2">
          <a
            href={current.link}
            target="_blank"
            rel="noopener noreferrer"
            className="group/btn inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3.5 py-2 font-mono text-[10px] uppercase tracking-wider text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            <Globe className="h-3.5 w-3.5" />
            Visit live
            <ArrowUpRight className="h-3 w-3 transition-transform group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
          </a>
        </div>

        {/* Dots */}
        <div className="flex items-center gap-1.5">
          {designs.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show ${p.title}`}
              className="cursor-pointer p-1"
            >
              <span
                className={`block h-1.5 rounded-full transition-all duration-300 ${
                  i === active ? "w-5 bg-zinc-900 dark:bg-zinc-100" : "w-1.5 bg-zinc-300 dark:bg-zinc-700"
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ProjectsSection({ onOpenAllProjects }: ProjectsProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const open = (p: ProjectItem) => setOpenIndex(portfolioItems.indexOf(p));

  return (
    <section id="projects" className="space-y-6">

      <motion.div {...reveal()} className="flex items-center justify-between">
        <SectionLabel>projects</SectionLabel>
        <button
          onClick={onOpenAllProjects}
          className="cursor-pointer font-mono text-xs uppercase tracking-wider text-zinc-500 transition hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          all {portfolioItems.length} →
        </button>
      </motion.div>

      {/* The featured project beside the three apps on wide screens, stacked on phones and tablets */}
      {/* 6:5 split: the 16:10 project on the left ends up exactly as tall as a 4:3 stage for the phones */}
      <div className="grid gap-8 lg:grid-cols-[6fr_5fr] lg:gap-5">
        <FeaturedProject project={featured} onOpen={() => open(featured)} compact />
        <motion.div {...reveal(0.12)} className="min-w-0">
          <AppTrio apps={trio} onOpen={open} />
        </motion.div>
      </div>



      <ProjectDrawer
        projects={portfolioItems}
        index={openIndex}
        onIndexChange={setOpenIndex}
        onClose={() => setOpenIndex(null)}
      />
    </section>
  );
}

