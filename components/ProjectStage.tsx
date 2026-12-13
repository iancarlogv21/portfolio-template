// components/ProjectStage.tsx
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ProjectItem } from "@/data/projects";
import { FeaturedProject } from "./ProjectsSection";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * One stage for the big showcases: tabs on top, and only the chosen project's
 * showcase is on the page. Everything else stays unloaded until picked, so the
 * page holds one set of moving screens instead of five.
 */
export default function ProjectStage({
  projects,
  onOpen,
}: {
  projects: ProjectItem[];
  onOpen: (p: ProjectItem) => void;
}) {
  const [pick, setPick] = useState(0);
  const n = projects.length;
  // A filter change can leave fewer projects than the last pick
  const active = Math.min(pick, n - 1);
  const current = projects[active];

  // Tabs row: scrolls sideways once there are more projects than fit; the edges fade
  // (and arrows show on wide screens) only on the side that has more tabs
  const rowRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });
  const [hover, setHover] = useState<{ i: number; x: number } | null>(null);
  const measure = useCallback(() => {
    const el = rowRef.current;
    if (!el) return;
    const left = el.scrollLeft > 4;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    setEdges((e) => (e.left === left && e.right === right ? e : { left, right }));
  }, []);
  useEffect(() => {
    const el = rowRef.current;
    if (!el) return;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure, n]);
  // Keep the chosen tab in view (e.g. after swiping the stage)
  useEffect(() => {
    // Sideways only, so the page itself never jumps
    const row = rowRef.current;
    const tab = row?.children[active] as HTMLElement | undefined;
    if (!row || !tab) return;
    const left = tab.offsetLeft - row.offsetLeft;
    if (left < row.scrollLeft + 24) row.scrollTo({ left: Math.max(0, left - 48), behavior: "smooth" });
    else if (left + tab.offsetWidth > row.scrollLeft + row.clientWidth - 24)
      row.scrollTo({ left: left + tab.offsetWidth - row.clientWidth + 48, behavior: "smooth" });
  }, [active]);
  const nudge = (dir: number) => rowRef.current?.scrollBy({ left: dir * 240, behavior: "smooth" });

  if (!current) return null;

  const go = (dir: number) => setPick((active + dir + n) % n);

  return (
    <section aria-label="Featured projects" className="space-y-4">
      {/* Dock: app icons only (names on hover), so many apps still fit in one tidy row.
          It scrolls sideways if they don't all fit; the edges fade and arrows show on wide screens. */}
      <div className="relative w-fit max-w-full">
        <div className="rounded-2xl border border-zinc-200 bg-white p-1.5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60">
          <div
            ref={rowRef}
            role="tablist"
            aria-label="Choose a project"
            onScroll={() => {
              measure();
              setHover(null);
            }}
            style={{
              maskImage: `linear-gradient(to right, ${edges.left ? "transparent" : "black"}, black 40px, black calc(100% - 40px), ${edges.right ? "transparent" : "black"})`,
              WebkitMaskImage: `linear-gradient(to right, ${edges.left ? "transparent" : "black"}, black 40px, black calc(100% - 40px), ${edges.right ? "transparent" : "black"})`,
            }}
            className="flex snap-x gap-1 overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {projects.map((p, i) => {
              const on = i === active;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-label={p.title}
                  onClick={() => setPick(i)}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "mouse") return; // touch screens show the name under the dock instead
                    const el = e.currentTarget;
                    const row = rowRef.current;
                    if (row) setHover({ i, x: el.offsetLeft - row.scrollLeft + el.offsetWidth / 2 + 6 });
                  }}
                  onPointerLeave={() => setHover(null)}
                  className="group relative flex h-12 w-12 shrink-0 snap-start cursor-pointer items-center justify-center rounded-xl"
                >
                  {on && (
                    <motion.span
                      layoutId="stage-tab"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-xl bg-zinc-100 ring-1 ring-zinc-200 dark:bg-zinc-800 dark:ring-zinc-700"
                    >
                      {/* The dot under the open app */}
                      <span className="absolute bottom-[3px] left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-zinc-900 dark:bg-zinc-100" />
                    </motion.span>
                  )}
                  {p.icon ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.icon}
                      alt=""
                      width={32}
                      height={32}
                      className={`relative h-8 w-8 rounded-[9px] ring-1 ring-black/5 transition-[filter,opacity,transform] duration-300 group-hover:-translate-y-0.5 ${
                        on ? "" : "opacity-60 grayscale group-hover:opacity-100 group-hover:grayscale-0"
                      }`}
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className={`relative flex h-8 w-8 items-center justify-center rounded-[9px] bg-zinc-900 font-mono text-xs text-white transition-[opacity,transform] duration-300 group-hover:-translate-y-0.5 dark:bg-zinc-100 dark:text-zinc-900 ${
                        on ? "" : "opacity-55 group-hover:opacity-100"
                      }`}
                    >
                      {p.title.charAt(0)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Name on hover (outside the scrolling row, so it isn't clipped) */}
        <AnimatePresence>
          {hover && projects[hover.i] && (
            <motion.span
              key="tip"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0, left: hover.x }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.15 }}
              style={{ left: hover.x }}
              className="pointer-events-none absolute -top-8 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg bg-zinc-900 px-2 py-1 text-[11px] font-medium text-white shadow-md dark:bg-zinc-100 dark:text-zinc-900"
            >
              {projects[hover.i].title}
            </motion.span>
          )}
        </AnimatePresence>

        {/* Wide screens: arrows on the side with more apps */}
        {[
          { dir: -1, show: edges.left, Icon: ChevronLeft, pos: "-left-3", label: "Earlier projects" },
          { dir: 1, show: edges.right, Icon: ChevronRight, pos: "-right-3", label: "More projects" },
        ].map(({ dir, show, Icon, pos, label }) => (
          <button
            key={dir}
            type="button"
            tabIndex={-1}
            aria-label={label}
            onClick={() => nudge(dir)}
            className={`absolute top-1/2 ${pos} hidden h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 shadow-sm transition-opacity duration-300 hover:text-zinc-900 md:flex dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100 ${
              show ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
          </button>
        ))}
      </div>

      {/* The open app's name, under the dock */}
      <p className="flex items-baseline gap-2.5 px-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={current.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="text-[15px] font-semibold text-zinc-900 dark:text-zinc-100"
          >
            {current.title}
          </motion.span>
        </AnimatePresence>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
          {current.tag} · Featured {active + 1} / {n}
        </span>
      </p>

      {/* The stage: one showcase at a time; swipe sideways on touch screens */}
      <motion.div
        onPanEnd={(_, info) => {
          if (Math.abs(info.offset.x) < 50 || Math.abs(info.offset.x) < Math.abs(info.offset.y)) return;
          go(info.offset.x < 0 ? 1 : -1);
        }}
        className="touch-pan-y"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease }}
            role="tabpanel"
            aria-label={current.title}
          >
            <FeaturedProject project={current} onOpen={() => onOpen(current)} reveal={false} />
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
