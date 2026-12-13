// components/ExperienceModal.tsx
"use client";

import React, { useMemo, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { portfolioItems } from "@/data/projects";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useScroll,
  useSpring,
} from "framer-motion";
import {
  ArrowUpRight,
  Award,
  ChevronDown,
  GraduationCap,
  Rocket,
  Users,
  type LucideIcon,
} from "lucide-react";
import MobileHeader from "@/components/MobileHeader";
import {
  experienceTypes,
  timeline,
  type Experience,
  type ExperienceType,
} from "@/data/experience";
import { playSound } from "@/utils/sound";
import PageBackdrop from "./PageBackdrop";

interface ExperienceModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  onOpenMobileMenu?: () => void;
  onNavigate?: (sectionId: string) => void;
}

export const typeIcons: Record<ExperienceType, LucideIcon> = {
  education: GraduationCap,
  project: Rocket,
  credential: Award,
  community: Users,
};

const years = timeline.map((t) => Number(t.year));
const span = `${Math.min(...years)} – ${Math.max(...years)}`;

export function NowBadge() {
  return (
    <span className="inline-flex items-center rounded-full border border-zinc-300 bg-zinc-100 px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
      Now
    </span>
  );
}

function TimelineEntry({
  item,
  open,
  onToggle,
}: {
  item: Experience;
  open: boolean;
  onToggle: () => void;
}) {
  const Icon = typeIcons[item.type];
  const panelId = `exp-panel-${item.id}`;

  return (
    <motion.li
      layout
      initial={{ opacity: 0, transform: "translateY(16px)" }}
      whileInView={{ opacity: 1, transform: "translateY(0px)" }}
      viewport={{ once: true, margin: "-40px" }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="relative pl-14"
    >
      {/* Node on the line */}
      <span
        aria-hidden="true"
        className={`absolute left-0 top-3 flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-300 ${
          open
            ? "scale-105 border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
            : "border-zinc-200 bg-white text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
        }`}
      >
        <Icon className="h-4 w-4" />
      </span>

      <div
        className={`overflow-hidden rounded-2xl border transition-all duration-300 ${
          open
            ? "border-zinc-300 bg-white shadow-md dark:border-zinc-700 dark:bg-zinc-900"
            : "border-zinc-200 bg-white/60 hover:border-zinc-300 hover:bg-white dark:border-zinc-800 dark:bg-zinc-900/40 dark:hover:border-zinc-700 dark:hover:bg-zinc-900"
        }`}
      >
        <button
          type="button"
          onClick={() => {
            playSound("click");
            onToggle();
          }}
          aria-expanded={open}
          aria-controls={panelId}
          className="flex w-full cursor-pointer items-start justify-between gap-3 p-4 text-left sm:p-5"
        >
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                {experienceTypes[item.type]}
              </span>
              {item.current && <NowBadge />}
            </div>
            <h3 className="text-sm font-semibold tracking-tight text-zinc-900 sm:text-base dark:text-zinc-100">
              {item.title}
            </h3>
            <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">{item.org}</p>
          </div>
          <ChevronDown
            aria-hidden="true"
            className={`mt-1 h-4 w-4 shrink-0 text-zinc-500 transition-transform duration-300 ${open ? "rotate-180" : ""} dark:text-zinc-400`}
          />
        </button>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id={panelId}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="space-y-4 border-t border-dashed border-zinc-200 px-4 pb-4 pt-4 sm:px-5 sm:pb-5 dark:border-zinc-800">
                <p className="text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-300">{item.desc}</p>
                {item.tags && (
                  <div className="flex flex-wrap gap-1.5">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-zinc-100 px-2.5 py-1 font-mono text-[10px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                {item.link && (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/link inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-100"
                  >
                    View live
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
                  </a>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.li>
  );
}

const lineClass = "absolute bottom-0 left-[19px] top-0 w-px origin-top bg-zinc-900 dark:bg-zinc-100";

/** The timeline's line, filling as you scroll. Browsers with scroll-driven animations run it
    themselves (exp-line in globals.css), with no JavaScript per frame; others use the version below. */
function TimelineFill(props: { scroller: RefObject<HTMLDivElement | null>; list: RefObject<HTMLDivElement | null> }) {
  const native = useSyncExternalStore(
    () => () => {},
    () => CSS.supports("animation-timeline: view()"),
    () => true
  );
  return native ? <span aria-hidden="true" className={`exp-line ${lineClass}`} /> : <ScriptedFill {...props} />;
}

function ScriptedFill({ scroller, list }: { scroller: RefObject<HTMLDivElement | null>; list: RefObject<HTMLDivElement | null> }) {
  const { scrollYProgress } = useScroll({
    container: scroller,
    target: list,
    offset: ["start 70%", "end 70%"],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  // Own GPU layer: the line only stretches, instead of being drawn again each frame
  return <motion.span aria-hidden="true" style={{ scaleY: progress, willChange: "transform" }} className={lineClass} />;
}

function ExperienceContent() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<"all" | ExperienceType>("all");
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set([timeline[0].id, timeline[1].id]));

  const visible = useMemo(
    () => (filter === "all" ? timeline : timeline.filter((t) => t.type === filter)),
    [filter]
  );

  const groups = useMemo(() => {
    const map = new Map<string, Experience[]>();
    visible.forEach((t) => map.set(t.year, [...(map.get(t.year) ?? []), t]));
    return [...map.entries()];
  }, [visible]);

  const allOpen = visible.every((t) => openIds.has(t.id));

  const toggle = (id: string) =>
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const chips: { id: "all" | ExperienceType; label: string; count: number }[] = [
    { id: "all", label: "All", count: timeline.length },
    ...(Object.keys(experienceTypes) as ExperienceType[]).map((t) => ({
      id: t,
      label: experienceTypes[t],
      count: timeline.filter((x) => x.type === t).length,
    })),
  ];

  return (
    <div ref={scrollRef} data-page-scroll className="relative flex-1 overflow-y-auto p-6 pb-24 md:p-16">
      <div className="mx-auto max-w-3xl space-y-8">
        {/* Header */}
        <div className="space-y-4">
          <div className="space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Archive</span>
            <h1 className="font-mono text-xl font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
              03 — experience &amp; timeline
            </h1>
            <p className="font-mono text-xs text-zinc-500">Complete professional and academic history.</p>
          </div>

          {/* Quick stats */}
          <div className="grid grid-cols-3 gap-2 sm:max-w-md">
            {[
              { value: String(timeline.length), label: "Milestones" },
              // Same count as the Projects page, so it grows on its own with every new project
              { value: String(portfolioItems.length), label: "Projects" },
              { value: span, label: "Journey" },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-xl border border-zinc-200 bg-white px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/60"
              >
                <p className="font-mono text-sm font-bold text-zinc-900 dark:text-zinc-100">{s.value}</p>
                <p className="font-mono text-[9px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Filters + expand toggle (sticky while scrolling) */}
        <div className="sticky -top-6 z-20 -mx-6 flex items-center justify-between gap-3 border-b border-zinc-200/70 bg-white px-6 py-3 md:-top-16 md:mx-0 md:rounded-2xl md:border md:px-3 dark:border-zinc-800/70 dark:bg-zinc-950">
          <div className="flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {chips.map((chip) => {
              const active = filter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setFilter(chip.id)}
                  className={`relative shrink-0 cursor-pointer rounded-full px-3 py-1.5 font-mono text-[11px] transition-colors ${
                    active
                      ? "text-white dark:text-zinc-900"
                      : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="exp-chip"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-zinc-900 dark:bg-zinc-100"
                    />
                  )}
                  <span className="relative">
                    {chip.label} <span className="opacity-50">{chip.count}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() =>
              setOpenIds((prev) => {
                const next = new Set(prev);
                visible.forEach((t) => (allOpen ? next.delete(t.id) : next.add(t.id)));
                return next;
              })
            }
            className="hidden shrink-0 cursor-pointer font-mono text-[10px] uppercase tracking-wider text-zinc-500 hover:text-zinc-900 sm:block dark:hover:text-zinc-100"
          >
            {allOpen ? "Collapse all" : "Expand all"}
          </button>
        </div>

        {/* Timeline */}
        <div ref={listRef} className="exp-list relative">
          {/* Track + animated fill */}
          <span aria-hidden="true" className="absolute bottom-0 left-[19px] top-0 w-px bg-zinc-200 dark:bg-zinc-800" />
          <TimelineFill scroller={scrollRef} list={listRef} />

          <div className="space-y-10">
            <AnimatePresence mode="popLayout" initial={false}>
              {groups.map(([year, items]) => (
                <motion.section
                  key={year}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-4"
                >
                  <div className="relative flex items-center gap-3 pl-14">
                    <span
                      aria-hidden="true"
                      className="absolute left-[15px] h-2.5 w-2.5 rounded-full border-2 border-white bg-zinc-400 ring-1 ring-zinc-300 dark:border-zinc-950 dark:bg-zinc-500 dark:ring-zinc-700"
                    />
                    <h2 className="font-mono text-2xl font-bold tracking-tight text-zinc-300 dark:text-zinc-700">
                      {year}
                    </h2>
                  </div>
                  <ul className="space-y-3">
                    <AnimatePresence mode="popLayout" initial={false}>
                      {items.map((item) => (
                        <TimelineEntry
                          key={item.id}
                          item={item}
                          open={openIds.has(item.id)}
                          onToggle={() => toggle(item.id)}
                        />
                      ))}
                    </AnimatePresence>
                  </ul>
                </motion.section>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ExperienceModal({
  isOpen,
  onOpenMobileMenu,
  onNavigate
}: ExperienceModalProps) {
  if (!isOpen) return null;

  return (
    <MotionConfig reducedMotion="user">
      <div className="fixed inset-y-0 right-0 left-0 md:left-64 h-screen overflow-hidden z-[99999] bg-white dark:bg-zinc-950 flex flex-col animate-in fade-in duration-200">
        <PageBackdrop />
        {/* Persistent Global Mobile Header */}
        {onOpenMobileMenu && onNavigate && (
          <div className="md:hidden shrink-0">
            <MobileHeader
              onOpenMobileMenu={onOpenMobileMenu}
              onNavigate={onNavigate}
            />
          </div>
        )}

        <ExperienceContent />
      </div>
    </MotionConfig>
  );
}
