// components/AllProjectsModal.tsx
"use client";

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { MotionConfig, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Code2, Globe, Smartphone } from "lucide-react";
import { portfolioItems, projectCategories, type ProjectItem } from "@/data/projects";
import { getTech } from "@/data/tech-stack";
import MobileHeader from "@/components/MobileHeader";
import { AiBadge, BrowserPreview, StackLogos } from "@/components/ProjectCards";
import DeviceShowcase from "@/components/DeviceShowcase";
import DemoPlayer from "@/components/DemoPlayer";
import TechIcon from "@/components/TechIcon";
import AnimatedAppIcon from "@/components/AppMascots";
import { restWhileScrolling } from "@/utils/scrollCalm";
import { turnPage } from "@/utils/turnPage";
import PageBackdrop from "@/components/PageBackdrop";

interface AllProjectsModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  initialCategory?: string;
  onOpenMobileMenu?: () => void;
  onNavigate?: (sectionId: string) => void;
}

// Projects with `showcase: true` are shown as big cards at the top; everything else is listed under "More projects"
const isApp = (p: ProjectItem) => !!p.showcase;

/**
 * Projects page. A light list (app rows with icons, then a plain text list of everything else),
 * so it stays smooth. Tapping a project opens its details page, the only place its
 * heavy preview (device showcase, recordings) loads.
 */
export default function AllProjectsModal({
  isOpen,
  initialCategory = "all",
  onOpenMobileMenu,
  onNavigate,
}: AllProjectsModalProps) {
  const [activeTab, setActiveTab] = useState<string>(initialCategory);
  const [openId, setOpenId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const listScroll = useRef(0);

  const filtered = useMemo(
    () => (activeTab === "all" ? portfolioItems : portfolioItems.filter((p) => p.category === activeTab)),
    [activeTab]
  );
  const apps = filtered.filter(isApp);
  const rest = filtered.filter((p) => !isApp(p));
  // Prev / next on the details page follow the order on the list
  const ordered = useMemo(() => [...filtered.filter(isApp), ...filtered.filter((p) => !isApp(p))], [filtered]);
  const openIndex = openId ? ordered.findIndex((p) => p.id === openId) : -1;
  const project = openIndex >= 0 ? ordered[openIndex] : null;

  const open = (id: string) => {
    if (!openId) listScroll.current = scrollRef.current?.scrollTop ?? 0;
    turnPage(() => setOpenId(id));
  };
  const back = () => turnPage(() => setOpenId(null));

  // Details start at the top; going back returns to where you were on the list
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = openId ? 0 : listScroll.current;
  }, [openId]);

  // Esc goes back to the list
  useEffect(() => {
    if (!openId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") turnPage(() => setOpenId(null));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openId]);

  if (!isOpen) return null;

  return (
    <MotionConfig reducedMotion="user">
      <div className="fixed inset-y-0 right-0 left-0 md:left-64 h-screen overflow-hidden z-[99999] bg-white dark:bg-zinc-950 flex flex-col animate-in fade-in duration-200">
        <PageBackdrop />
        {/* Persistent Global Mobile Header */}
        {onOpenMobileMenu && onNavigate && (
          <div className="md:hidden shrink-0">
            <MobileHeader onOpenMobileMenu={onOpenMobileMenu} onNavigate={onNavigate} />
          </div>
        )}

        {/* A fresh scroller per view, so the smooth scroller doesn't carry the old position over */}
        <div key={openId ?? "list"} ref={scrollRef} data-page-scroll className="relative flex-1 overflow-y-auto overflow-x-hidden overscroll-contain p-6 md:p-12 pb-24">
          {project ? (
            <ProjectDetail
              key={project.id}
              project={project}
              prev={ordered[(openIndex - 1 + ordered.length) % ordered.length]}
              next={ordered[(openIndex + 1) % ordered.length]}
              onBack={back}
              onOpen={open}
            />
          ) : (
            <div className="mx-auto max-w-3xl space-y-9">
              {/* Page Title */}
              <header className="space-y-3">
                <h2 className="flex items-baseline gap-2 font-mono text-xl font-bold text-zinc-900 dark:text-zinc-100">
                  Projects <span className="text-xs font-normal text-zinc-500 dark:text-zinc-400">[{portfolioItems.length}]</span>
                </h2>
                <p className="max-w-xl text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                  Things I&apos;ve built and shipped, from idea to live.
                </p>
              </header>

              {/* Filter chips */}
              <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {projectCategories.map((tab) => {
                  const count =
                    tab.id === "all"
                      ? portfolioItems.length
                      : portfolioItems.filter((i) => i.category === tab.id).length;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`relative shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 font-mono text-[11px] transition-colors ${
                        active
                          ? "text-white dark:text-zinc-900"
                          : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="projects-chip"
                          transition={{ type: "spring", stiffness: 400, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-zinc-900 dark:bg-zinc-100"
                        />
                      )}
                      <span className="relative">
                        {tab.label} <span className="opacity-50">{count}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {filtered.length === 0 && (
                <div className="py-16 text-center text-xs font-mono text-zinc-500 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl dark:text-zinc-400">
                  No items found in this category yet.
                </div>
              )}

              {/* Featured: one card per line, icon first */}
              {apps.length > 0 && (
                <section className="space-y-3">
                  <SectionHead label="Featured" count={apps.length} />
                  <ul className="space-y-3">
                    {apps.map((p, i) => (
                      <li
                        key={p.id}
                        style={{ animationDelay: `${i * 45}ms` }}
                        className="rise-in"
                      >
                        <button
                          type="button"
                          onClick={() => open(p.id)}
                          className="group relative flex w-full cursor-pointer items-start gap-4 overflow-hidden rounded-2xl border border-zinc-200/80 bg-gradient-to-br from-zinc-50 via-white to-white p-4 text-left transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-lg hover:shadow-zinc-900/[0.04] sm:gap-5 sm:p-5 dark:border-zinc-800/80 dark:from-zinc-900 dark:via-zinc-950 dark:to-zinc-950 dark:hover:border-zinc-700 dark:hover:shadow-black/40"
                        >
                          <AppIcon
                            project={p}
                            className="h-14 w-14 rounded-[15px] shadow-sm transition-transform duration-500 ease-out group-hover:-rotate-6 group-hover:scale-105"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                              <span className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                                {p.title}
                              </span>
                              <span className="rounded-full border border-zinc-200 bg-white/70 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900/70 dark:text-zinc-400">
                                {p.tag}
                              </span>
                              {p.ai && <AiBadge />}
                              {meta(p) && (
                                <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">{meta(p)}</span>
                              )}
                            </div>
                            <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                              {p.summary ?? shortDesc(p.desc)}
                            </p>
                            <div className="mt-3.5 flex items-center justify-between gap-3">
                              {/* Logos give way first, so the arrow always stays inside the card */}
                              <div className="min-w-0 overflow-hidden p-px">
                                <StackLogos stack={p.stack} max={4} />
                              </div>
                              <span className="inline-flex shrink-0 items-center gap-1 pr-0.5 font-mono text-[11px] text-zinc-500 transition-colors group-hover:text-zinc-900 dark:group-hover:text-zinc-100">
                                <span className="hidden lg:inline">View details</span>
                                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                              </span>
                            </div>
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Everything else: a plain text list */}
              {rest.length > 0 && (
                <section>
                  <SectionHead label={apps.length > 0 ? "More projects" : "Projects"} count={rest.length} />
                  <ul>
                    {rest.map((p) => (
                      <li key={p.id} className="border-b border-zinc-100 last:border-b-0 dark:border-zinc-900">
                        <button
                          type="button"
                          onClick={() => open(p.id)}
                          className="group grid w-full cursor-pointer grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 px-1 py-5 text-left md:grid-cols-[15rem_1fr_auto] md:gap-x-8"
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            <AppIcon
                              project={p}
                              className="h-9 w-9 rounded-[10px] transition-transform duration-500 ease-out group-hover:-rotate-6 group-hover:scale-105"
                            />
                            <span className="text-sm font-medium text-zinc-900 decoration-zinc-300 underline-offset-4 group-hover:underline dark:text-zinc-100 dark:decoration-zinc-600">
                              {p.name ?? shortTitle(p.title)}
                            </span>
                          </span>
                          <span className="col-start-1 min-w-0 pl-12 md:col-start-auto md:pl-0">
                            <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
                              {p.tag}
                              {meta(p) && <span className="normal-case tracking-normal"> · {meta(p)}</span>}
                            </span>
                            <span className="mt-1 line-clamp-2 block text-[13px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                              {p.summary ?? shortDesc(p.desc)}
                            </span>
                          </span>
                          <ArrowRight
                            aria-hidden="true"
                            className="col-start-2 row-span-2 row-start-1 h-4 w-4 text-zinc-500 transition-[transform,color] duration-300 group-hover:translate-x-1 group-hover:text-zinc-900 md:col-start-3 md:row-span-1 dark:text-zinc-500 dark:group-hover:text-zinc-100"
                          />
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )}
        </div>
      </div>
    </MotionConfig>
  );
}

/** "2026 · Solo": when it was built and by whom (either part may be missing). */
function meta(p: ProjectItem) {
  return [p.year, p.role].filter(Boolean).join(" · ");
}

/** Fallback when a project has no `summary`: its first sentence. */
function shortDesc(desc: string) {
  const m = desc.match(/^.*?[.!?](\s|$)/);
  return (m ? m[0] : desc).trim();
}

/** "Shop — Inventory System" → "Shop"; "my-tool (Final Project)" → "my-tool". */
function shortTitle(title: string) {
  return title.split(" — ")[0].replace(/\s*\(.*\)$/, "");
}

function DetailHead({ title, note }: { title: string; note?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-zinc-200 pb-2 dark:border-zinc-800">
      <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">{title}</h3>
      {note && <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">{note}</span>}
    </div>
  );
}

function SectionHead({ label, count }: { label: string; count: number }) {
  return (
    <p className="border-b border-zinc-200 pb-2 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
      {label} · {count}
    </p>
  );
}

function AppIcon({ project, className }: { project: ProjectItem; className: string }) {
  return project.icon ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={project.icon} alt="" width={64} height={64} className={`shrink-0 ring-1 ring-black/5 ${className}`} />
  ) : (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center bg-zinc-900 font-mono text-sm text-white dark:bg-zinc-100 dark:text-zinc-900 ${className}`}
    >
      {project.title.charAt(0)}
    </span>
  );
}

/** One project's page: live link up top, then its preview, highlights and stack. */
function ProjectDetail({
  project,
  prev,
  next,
  onBack,
  onOpen,
}: {
  project: ProjectItem;
  prev: ProjectItem;
  next: ProjectItem;
  onBack: () => void;
  onOpen: (id: string) => void;
}) {
  const hasIcon = !!project.icon;
  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto max-w-4xl space-y-7"
    >
      <button
        type="button"
        onClick={onBack}
        className="group inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs text-zinc-500 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
      >
        <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
        Projects
      </button>

      <header className="space-y-4">
        <div className="flex items-center gap-4">
          {hasIcon && <AppIcon project={project} className="h-14 w-14 rounded-2xl md:h-16 md:w-16" />}
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 md:text-3xl dark:text-zinc-100">
              {project.title}
            </h1>
            <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
              {project.tag}
              {project.ai && " · AI"}
              {meta(project) && <span className="normal-case tracking-normal"> · {meta(project)}</span>}
            </p>
          </div>
        </div>
        <p className="max-w-2xl text-sm leading-relaxed text-zinc-600 md:text-[15px] dark:text-zinc-400">{project.desc}</p>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            className="group/btn inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-zinc-900 px-5 py-3 font-mono text-xs uppercase tracking-wider text-white transition hover:bg-zinc-700 sm:flex-none dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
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
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 px-4 py-3 font-mono text-xs uppercase tracking-wider text-zinc-900 transition hover:border-zinc-400 dark:border-zinc-800 dark:text-zinc-100 dark:hover:border-zinc-600"
            >
              <Code2 className="h-4 w-4" /> Code
            </a>
          )}
          {/* Showcase projects already have the demo button on their preview */}
          {project.demoVideo && !project.showcase && (
            <DemoPlayer src={project.demoVideo} poster={project.demoPoster} title={project.title} className="!py-2" />
          )}
        </div>
      </header>

      {/* The preview: only this one project's media loads */}
      {project.showcase ? (
        <DeviceShowcase project={project} />
      ) : (
        <BrowserPreview
          project={project}
          sizes="(min-width: 1024px) 900px, 100vw"
          autoPlay
          className="aspect-[16/10]"
        />
      )}

      {project.highlights && project.highlights.length > 0 && (
        <section className="space-y-3">
          <DetailHead title="Highlights" note={`${project.highlights.length} features`} />
          <ol className="grid gap-2.5 sm:grid-cols-2">
            {project.highlights.map((h, i) => (
              <motion.li
                key={h}
                initial={{ opacity: 0, transform: "translateY(10px)" }}
                whileInView={{ opacity: 1, transform: "translateY(0px)" }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.45, delay: (i % 2) * 0.06, ease: [0.16, 1, 0.3, 1] }}
                className="flex gap-3 rounded-2xl border border-zinc-200/80 bg-zinc-50/60 p-4 dark:border-zinc-800/80 dark:bg-zinc-900/40"
              >
                <span className="font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-[13px] leading-relaxed text-zinc-700 dark:text-zinc-300">{h}</span>
              </motion.li>
            ))}
          </ol>
        </section>
      )}

      {/* Tech stack: the logos orbit the app icon (name on hover or tap) */}
      <section className="space-y-3">
        <DetailHead title="Built with" note={`${project.stack.length} ${project.stack.length === 1 ? "tool" : "tools"}`} />
        <motion.div
          ref={restWhileScrolling}
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="orbit relative mx-auto h-[300px] w-full max-w-md overflow-x-clip [--r:112px] sm:h-[380px] sm:[--r:150px]"
        >
          {/* Rings */}
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 h-[calc(var(--r)*2)] w-[calc(var(--r)*2)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-zinc-200 dark:border-zinc-800"
          />
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 h-[calc(var(--r)*1.2)] w-[calc(var(--r)*1.2)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-zinc-100 dark:border-zinc-900"
          />

          {/* The app in the middle, its mascot moving as it does in the app */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            {/* Soft glow: a gradient, not a blur (a blur is redrawn whenever anything near it moves) */}
            <span aria-hidden="true" className="absolute -inset-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(24_24_27/0.1),transparent)] dark:bg-[radial-gradient(closest-side,rgb(255_255_255/0.08),transparent)]" />
            <AnimatedAppIcon project={project} className="relative h-20 w-20 rounded-[22px] shadow-lg sm:h-24 sm:w-24 sm:rounded-[26px]" />
          </div>

          {/* The logos, kept upright while the ring turns */}
          <ul className="orbit-spin absolute inset-0">
            {project.stack.map((name, i) => {
              const angle = (i / project.stack.length) * 360 - 90;
              return (
                <li
                  key={name}
                  className="absolute left-1/2 top-1/2"
                  style={{ transform: `rotate(${angle}deg) translateX(var(--r)) rotate(${-angle}deg)` }}
                >
                  <div className="orbit-counter -ml-6 -mt-6 sm:-ml-7 sm:-mt-7">
                    <button
                      type="button"
                      aria-label={name}
                      style={{ animationDelay: `${-i * 0.7}s` }}
                      className="group/t tech-float relative flex h-12 w-12 cursor-default items-center justify-center rounded-2xl bg-white shadow-md shadow-zinc-900/[0.06] ring-1 ring-zinc-200 transition-shadow duration-300 hover:shadow-lg focus-visible:outline-none sm:h-14 sm:w-14 dark:bg-zinc-900 dark:shadow-black/40 dark:ring-zinc-700"
                    >
                      <TechIcon item={getTech(name)} className="h-6 w-6 transition-transform duration-300 group-hover/t:scale-110 sm:h-7 sm:w-7" />
                      <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-zinc-900 px-2 py-1 font-mono text-[10px] text-white opacity-0 transition-opacity duration-200 group-hover/t:opacity-100 group-focus/t:opacity-100 dark:bg-zinc-100 dark:text-zinc-900">
                        {name}
                      </span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </motion.div>
        <p className="text-center font-mono text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">{project.stack.join("  ·  ")}</p>
      </section>

      {project.installSteps && project.installSteps.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Add to home screen</h3>
            <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">No app store needed</span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {project.installSteps.map((item) => (
              <div key={item.device} className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900">
                <p className="flex items-center gap-1.5 text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">
                  <Smartphone aria-hidden="true" className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" />
                  {item.device}
                  <span className="font-mono text-[10px] font-normal uppercase tracking-wider text-zinc-500 dark:text-zinc-400">{item.browser}</span>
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
        <dl className="grid gap-2 md:grid-cols-3">
          {(
            [
              ["Problem", project.caseStudy.problem],
              ["What I built", project.caseStudy.built],
              ["Result", project.caseStudy.result],
            ] as const
          ).map(([label, text]) => (
            <div key={label} className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900">
              <dt className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">{label}</dt>
              <dd className="mt-1 text-[13px] leading-relaxed text-zinc-700 dark:text-zinc-300">{text}</dd>
            </div>
          ))}
        </dl>
      )}

      {/* Previous / next project */}
      {prev.id !== project.id && (
        <nav className="flex justify-between gap-4 border-t border-zinc-200 pt-5 pb-16 dark:border-zinc-800">
          {[
            { p: prev, label: "Previous", align: "text-left" },
            { p: next, label: "Next", align: "text-right" },
          ].map(({ p, label, align }) => (
            <button
              key={label}
              type="button"
              onClick={() => onOpen(p.id)}
              className={`group min-w-0 cursor-pointer ${align}`}
            >
              <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">{label}</span>
              <span className="block truncate text-sm font-medium text-zinc-700 transition group-hover:text-zinc-900 dark:text-zinc-300 dark:group-hover:text-zinc-100">
                {p.name ?? shortTitle(p.title)}
              </span>
            </button>
          ))}
        </nav>
      )}
    </motion.article>
  );
}
