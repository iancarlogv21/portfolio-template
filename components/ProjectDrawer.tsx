// components/ProjectDrawer.tsx
"use client";

import { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useDragControls,
  type PanInfo,
} from "framer-motion";
import { Check, ArrowUpRight, ChevronLeft, ChevronRight, Code2, Globe, Smartphone, X } from "lucide-react";
import TechIcon from "./TechIcon";
import DemoPlayer from "./DemoPlayer";
import { AiBadge, BrowserPreview, StatusBadge, useMediaQuery } from "./ProjectCards";
import { getTech } from "@/data/tech-stack";
import type { ProjectItem } from "@/data/projects";

/**
 * Project detail panel. Right-side panel on desktop, bottom sheet on mobile.
 * ←/→ (or swiping the preview) moves between projects; Esc closes.
 */
export default function ProjectDrawer({
  projects,
  index,
  onIndexChange,
  onClose,
}: {
  projects: ProjectItem[];
  index: number | null;
  onIndexChange: (i: number) => void;
  onClose: () => void;
}) {
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const dragControls = useDragControls();
  const open = index !== null;
  const project = open ? projects[index] : null;
  const count = projects.length;

  const go = (dir: 1 | -1) => {
    if (index === null) return;
    onIndexChange((index + dir + count) % count);
  };

  // Keyboard: Esc closes, arrows navigate
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onIndexChange(((index ?? 0) + 1) % count);
      if (e.key === "ArrowLeft") onIndexChange(((index ?? 0) - 1 + count) % count);
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, index, count, onClose, onIndexChange]);

  const onSwipe = (_: unknown, info: PanInfo) => {
    if (Math.abs(info.offset.x) < 60 || Math.abs(info.offset.x) < Math.abs(info.offset.y)) return;
    go(info.offset.x < 0 ? 1 : -1);
  };

  if (!mounted) return null;

  return createPortal(
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {project && (
          <div className="fixed inset-0 z-[100002]">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="absolute inset-0 bg-zinc-950/55"
            />

            {/* Panel */}
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label={project.title}
              initial={isDesktop ? { x: "100%" } : { y: "100%" }}
              animate={isDesktop ? { x: 0 } : { y: 0 }}
              exit={isDesktop ? { x: "100%" } : { y: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              drag={isDesktop ? false : "y"}
              dragControls={dragControls}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 120 || info.velocity.y > 600) onClose();
              }}
              className="absolute inset-x-0 bottom-0 flex h-[90dvh] flex-col overflow-hidden rounded-t-3xl border border-zinc-200 bg-white shadow-2xl md:inset-y-0 md:left-auto md:right-0 md:h-full md:w-[min(560px,100vw)] md:rounded-none md:rounded-l-3xl dark:border-zinc-800 dark:bg-zinc-950"
            >
              {/* Mobile drag handle */}
              <div
                onPointerDown={(e) => dragControls.start(e)}
                className="flex shrink-0 touch-none justify-center pb-1 pt-3 md:hidden"
              >
                <span className="h-1.5 w-10 rounded-full bg-zinc-300 dark:bg-zinc-700" />
              </div>

              {/* Top bar */}
              <div className="flex shrink-0 items-center justify-between border-b border-zinc-200 px-5 py-3 dark:border-zinc-800">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => go(-1)}
                    aria-label="Previous project"
                    className="relative after:absolute after:-inset-1.5 after:content-[''] flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="min-w-[3.5rem] text-center font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
                    {String((index ?? 0) + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
                  </span>
                  <button
                    type="button"
                    onClick={() => go(1)}
                    aria-label="Next project"
                    className="relative after:absolute after:-inset-1.5 after:content-[''] flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close project details"
                  className="relative after:absolute after:-inset-1.5 after:content-[''] flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6 p-5 md:p-6"
                  >
                    <motion.div onPanEnd={onSwipe} className="relative touch-pan-y">
                      <BrowserPreview project={project} sizes="(min-width: 768px) 640px, 100vw" className="aspect-[16/10]" portrait />
                      {/* Full product demo with sound */}
                      {project.demoVideo && (
                        <DemoPlayer
                          src={project.demoVideo}
                          poster={project.demoPoster}
                          title={project.title}
                          className="absolute bottom-3 left-3 z-10"
                        />
                      )}
                    </motion.div>

                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={project.status} />
                        {project.ai && <AiBadge />}
                        <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                          {project.tag}
                        </span>
                      </div>
                      <h2 className="text-xl font-bold tracking-tight text-zinc-900 md:text-2xl dark:text-zinc-100">
                        {project.title}
                      </h2>
                      <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{project.desc}</p>
                    </div>

                    {project.highlights && project.highlights.length > 0 && (
                      <div className="space-y-2">
                        <h3 className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Highlights</h3>
                        <ul className="space-y-1.5">
                          {project.highlights.map((h) => (
                            <li key={h} className="flex gap-2.5 text-[13px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                              <Check aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-500 dark:text-zinc-400" />
                              {h}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {project.installSteps && project.installSteps.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex items-baseline justify-between gap-3">
                          <h3 className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                            Add to home screen
                          </h3>
                          <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">No app store needed</span>
                        </div>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {project.installSteps.map((item) => (
                            <div
                              key={item.device}
                              className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900"
                            >
                              <p className="flex items-center gap-1.5 text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">
                                <Smartphone aria-hidden="true" className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" />
                                {item.device}
                                <span className="font-mono text-[10px] font-normal uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                                  {item.browser}
                                </span>
                              </p>
                              <ol className="mt-2 space-y-1">
                                {item.steps.map((step, i) => (
                                  <li key={step} className="flex gap-2 text-[13px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                                    <span className="mt-0.75 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-white font-mono text-[9px] text-zinc-500 ring-1 ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:ring-zinc-700">
                                      {i + 1}
                                    </span>
                                    {step}
                                  </li>
                                ))}
                              </ol>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {project.caseStudy && (
                      <dl className="grid gap-2">
                        {(
                          [
                            ["Problem", project.caseStudy.problem],
                            ["What I built", project.caseStudy.built],
                            ["Result", project.caseStudy.result],
                          ] as const
                        ).map(([label, text]) => (
                          <div
                            key={label}
                            className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900"
                          >
                            <dt className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">{label}</dt>
                            <dd className="mt-1 text-[13px] leading-relaxed text-zinc-700 dark:text-zinc-300">{text}</dd>
                          </div>
                        ))}
                      </dl>
                    )}

                    <div className="space-y-2">
                      <h3 className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Built with</h3>
                      <div className="flex flex-wrap gap-2">
                        {project.stack.map((name) => (
                          <span
                            key={name}
                            className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 font-mono text-[11px] text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                          >
                            <TechIcon item={getTech(name)} className="h-3.5 w-3.5" />
                            {name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Actions */}
              <div className="flex shrink-0 gap-2 border-t border-zinc-200 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] dark:border-zinc-800">
                <a
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/btn flex flex-1 items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 py-3 font-mono text-xs uppercase tracking-wider text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
                >
                  {project.linkType === "repo" ? <Code2 className="h-4 w-4" /> : <Globe className="h-4 w-4" />}
                  {project.linkType === "repo" ? "View code" : "Visit live site"}
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
                </a>
                {project.repo && (
                  <a
                    href={project.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 rounded-xl border border-zinc-200 px-4 py-3 font-mono text-xs uppercase tracking-wider text-zinc-900 transition hover:border-zinc-400 dark:border-zinc-800 dark:text-zinc-100 dark:hover:border-zinc-600"
                  >
                    <Code2 className="h-4 w-4" />
                    Code
                  </a>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </MotionConfig>,
    document.body
  );
}
