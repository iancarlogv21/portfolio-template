// components/GithubSection.tsx
"use client";

import { site } from "@/data/site";
import React, { startTransition, useEffect, useMemo, useRef, useState } from "react";
import { animate, motion, useInView, useMotionValue, useTransform } from "framer-motion";
import { ArrowUpRight, Award, CalendarDays, Flame, Trophy } from "lucide-react";
import type { Achievement } from "@/app/api/github/achievements/route";
import SectionLabel from "./SectionLabel";

const USERNAME = site.githubUsername;

type Day = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };
const levelClass = [
  "bg-zinc-100 dark:bg-zinc-800/80",
  "bg-zinc-300 dark:bg-zinc-700",
  "bg-zinc-400 dark:bg-zinc-500",
  "bg-zinc-600 dark:bg-zinc-300",
  "bg-zinc-900 dark:bg-zinc-50",
];

/** What each GitHub achievement is for (shown when you hover a badge). */
const ACHIEVEMENT_INFO: Record<string, string> = {
  quickdraw: "Closed an issue or pull request within 5 minutes of opening it",
  "pull-shark": "Opened pull requests that got merged",
  yolo: "Merged a pull request without a review",
  starstruck: "Created a repository that many people starred",
  "pair-extraordinaire": "Co-authored commits on merged pull requests",
  "galaxy-brain": "Answered discussions with accepted answers",
  "public-sponsor": "Sponsored open source work",
  "arctic-code-vault-contributor": "Code preserved in the GitHub Arctic Code Vault",
};

const fmtDay = (iso: string) =>
  new Date(iso + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

/** Number that counts up when it scrolls into view. */
function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const mv = useMotionValue(0);
  const rounded = useTransform(mv, (v) => Math.round(v).toLocaleString());

  useEffect(() => {
    if (!inView) return;
    const controls = animate(mv, value, { duration: 1.2, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [inView, value, mv]);

  return <motion.span ref={ref}>{rounded}</motion.span>;
}

function computeStats(days: Day[]) {
  const total = days.reduce((s, d) => s + d.count, 0);
  let longest = 0;
  let run = 0;
  for (const d of days) {
    run = d.count > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  // Current streak: count back from today (today may still be empty)
  let current = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].count > 0) current++;
    else if (i === days.length - 1) continue;
    else break;
  }
  const best = days.reduce((b, d) => (d.count > b.count ? d : b), days[0]);
  return { total, longest, current, best };
}

export default function GithubSection() {
  const [days, setDays] = useState<Day[] | null>(null);
  const [error, setError] = useState(false);
  const [active, setActive] = useState<Day | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const cardInView = useInView(cardRef, { once: true, amount: 0.2 });
  const [achievements, setAchievements] = useState<Achievement[]>([]);

  // Achievement badges, read from the public profile by our own API (cached for 12 hours)
  useEffect(() => {
    const ctrl = new AbortController();
    fetch("/api/github/achievements", { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { achievements?: Achievement[] } | null) => j?.achievements && startTransition(() => setAchievements(j.achievements!)))
      .catch(() => {});
    return () => ctrl.abort();
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    fetch(`https://github-contributions-api.jogruber.de/v4/${USERNAME}?y=last`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      // A transition: React builds the ~370 day squares in small pieces between frames instead of
      // one long block (it held a phone's main thread for a fraction of a second)
      .then((j: { contributions: Day[] }) => startTransition(() => setDays(j.contributions)))
      .catch((e) => e?.name !== "AbortError" && setError(true));


    return () => ctrl.abort();
  }, []);

  // Weeks as columns (Sunday-first), padded at the start
  const weeks = useMemo(() => {
    if (!days?.length) return [];
    const pad = new Date(days[0].date + "T00:00:00").getDay();
    const cells: (Day | null)[] = [...Array(pad).fill(null), ...days];
    const cols: (Day | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) cols.push(cells.slice(i, i + 7));
    return cols;
  }, [days]);

  // One label per month, at the first week where the month changes (kept 3+ columns apart)
  const months = useMemo(() => {
    const labels: { col: number; text: string }[] = [];
    let prevMonth = -1;
    weeks.forEach((week, i) => {
      const first = week.find((d): d is Day => d !== null);
      if (!first) return;
      const date = new Date(first.date + "T00:00:00");
      if (date.getMonth() !== prevMonth) {
        prevMonth = date.getMonth();
        const last = labels[labels.length - 1];
        if (!last || i - last.col >= 3) {
          labels.push({ col: i, text: date.toLocaleDateString("en-US", { month: "short" }) });
        }
      }
    });
    return labels;
  }, [weeks]);

  // The ~370 day squares, created once per data load. Hover only changes `active`,
  // which updates the footer; React reuses this same element tree and skips the grid.
  // Highlight is pure CSS (hover/focus), with no per-cell layers, so it stays smooth.
  const cells = useMemo(
    () =>
      weeks.map((week, wi) =>
        week.map((day, di) =>
          day ? (
            <button
              key={day.date}
              type="button"
              aria-label={`${day.count} contributions on ${fmtDay(day.date)}`}
              onMouseEnter={() => setActive(day)}
              onFocus={() => setActive(day)}
              onBlur={() => setActive(null)}
              onClick={() => setActive(day)}
              style={{ gridRow: di + 2, gridColumn: wi + 2 }}
              className={`aspect-square w-full cursor-pointer rounded-[3px] outline-none transition-transform duration-150 ease-out hover:relative hover:z-20 hover:scale-[1.45] focus-visible:relative focus-visible:z-20 focus-visible:scale-[1.45] focus-visible:ring-1 focus-visible:ring-zinc-500 dark:focus-visible:ring-zinc-300 ${levelClass[day.level]}`}
            />
          ) : null
        )
      ),
    [weeks]
  );

  const stats = useMemo(() => (days?.length ? computeStats(days) : null), [days]);

  // Contributions per week, drawn as a soft line beside the total
  const spark = useMemo(() => {
    if (!weeks.length) return null;
    const totals = weeks.map((w) => w.reduce((n, d) => n + (d?.count ?? 0), 0));
    // Square-root scale so quiet weeks still show, and a soft curve between points
    const max = Math.sqrt(Math.max(1, ...totals));
    const W = 200, H = 40;
    const pts = totals.map((t, i) => [(i / (totals.length - 1)) * W, H - 4 - (Math.sqrt(t) / max) * (H - 8)] as const);
    const line = pts
      .map(([x, y], i) => {
        if (!i) return `M${x.toFixed(1)} ${y.toFixed(1)}`;
        const [px, py] = pts[i - 1];
        const cx = (px + x) / 2;
        return `C${cx.toFixed(1)} ${py.toFixed(1)} ${cx.toFixed(1)} ${y.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(" ");
    return { line, area: `${line} L${W} ${H} L0 ${H} Z` };
  }, [weeks]);

  // Start scrolled to the most recent weeks on small screens
  useEffect(() => {
    const el = scrollRef.current;
    if (el && weeks.length) el.scrollLeft = el.scrollWidth;
  }, [weeks.length]);

  const sideStats = stats
    ? [
        { icon: Flame, label: "Streak", value: stats.current, unit: stats.current === 1 ? "day" : "days" },
        { icon: Trophy, label: "Longest", value: stats.longest, unit: stats.longest === 1 ? "day" : "days" },
        {
          icon: CalendarDays,
          label: "Best day",
          value: stats.best.count,
          unit: `on ${new Date(stats.best.date + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}`,
        },
      ]
    : [];

  return (
    <section id="github" className="flex w-full flex-col gap-4">
      <div className="flex w-full items-center justify-between border-b border-zinc-100 pb-3 dark:border-zinc-800/70">
        <SectionLabel>github activity</SectionLabel>
        <a
          href={`https://github.com/${USERNAME}`}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-zinc-500 transition-colors hover:text-zinc-900 sm:text-[11px] dark:hover:text-zinc-100 dark:text-zinc-400"
        >
          @{USERNAME}
          <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>
      </div>

      <div ref={cardRef} className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-zinc-200/80 bg-gradient-to-b from-white to-zinc-50/80 shadow-[0_1px_2px_rgba(0,0,0,0.03),0_18px_40px_-30px_rgba(0,0,0,0.25)] dark:border-zinc-800 dark:from-zinc-900/60 dark:to-zinc-950/60">
        {/* Headline number, with the streaks beside it */}
        <div className="space-y-4 p-5 pb-4">
          <div className="flex items-end justify-between gap-4">
          <div>
            {stats ? (
              <p className="font-mono text-4xl font-bold leading-none tracking-tight text-zinc-900 dark:text-zinc-100">
                <CountUp value={stats.total} />
              </p>
            ) : (
              <div className="h-9 w-24 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800" />
            )}
            <p className="mt-1.5 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400">contributions this year</p>
          </div>
          {spark && (
            <svg viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true" className="hidden h-10 min-w-0 flex-1 self-center sm:block">
              <defs>
                <linearGradient id="gh-spark" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="currentColor" stopOpacity="0.16" />
                  <stop offset="1" stopColor="currentColor" stopOpacity="0" />
                </linearGradient>
              </defs>
              <g className="text-zinc-500 dark:text-zinc-400">
                <motion.path
                  d={spark.area}
                  fill="url(#gh-spark)"
                  initial={{ opacity: 0 }}
                  animate={cardInView ? { opacity: 1 } : {}}
                  transition={{ duration: 1, delay: 0.6 }}
                />
                <motion.path
                  d={spark.line}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  vectorEffect="non-scaling-stroke"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={cardInView ? { pathLength: 1 } : {}}
                  transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
                />
              </g>
            </svg>
          )}
          {/* Achievement badges from GitHub, overlapping like a little stack (they update on their own) */}
          {achievements.length > 0 && (
            <div className="shrink-0 text-right">
              <div>
                <a
                  href={`https://github.com/${USERNAME}?tab=achievements`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider text-zinc-500 transition-colors hover:text-zinc-900 dark:hover:text-zinc-100 dark:text-zinc-400"
                >
                  <Award aria-hidden="true" className="h-3 w-3" />
                  Badges
                </a>
              </div>
              <div className="mt-1 flex justify-end">
                <ul className="flex items-center">
                  {achievements.map((a, i) => (
                    <motion.li
                      key={a.slug}
                      initial={{ opacity: 0, transform: "scale(0.4) rotate(-20deg)" }}
                      whileInView={{ opacity: 1, transform: "scale(1) rotate(0deg)" }}
                      viewport={{ once: true }}
                      transition={{ type: "spring", stiffness: 320, damping: 15, delay: 0.35 + i * 0.1 }}
                      style={{ zIndex: achievements.length - i }}
                      className="group/badge relative -ml-2.5 first:ml-0 hover:!z-20 focus-within:!z-20"
                    >
                      <a
                        href={`https://github.com/${USERNAME}?achievement=${a.slug}&tab=achievements`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${a.name}${a.tier ? ` x${a.tier}` : ""}: ${ACHIEVEMENT_INFO[a.slug] ?? "GitHub achievement"}`}
                        className="block rounded-full ring-2 ring-white transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:scale-110 focus-visible:-translate-y-1 dark:ring-zinc-900"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={a.image} alt="" width={32} height={32} loading="lazy" className="h-8 w-8 rounded-full" />
                        {a.tier && (
                          <span className="absolute -bottom-1 -right-1 rounded-full bg-zinc-900 px-1 font-mono text-[8px] font-bold text-white ring-2 ring-white dark:bg-zinc-100 dark:text-zinc-900 dark:ring-zinc-900">
                            x{a.tier}
                          </span>
                        )}
                      </a>
                      {/* Name and what it's for, on hover or keyboard focus */}
                      <span
                        role="tooltip"
                        className="pointer-events-none absolute bottom-full right-0 z-30 mb-2 w-max max-w-[13rem] translate-y-1 rounded-lg bg-zinc-900 px-2.5 py-1.5 text-left text-[11px] leading-snug text-white opacity-0 shadow-lg transition-all duration-200 group-hover/badge:translate-y-0 group-hover/badge:opacity-100 group-focus-within/badge:translate-y-0 group-focus-within/badge:opacity-100 dark:bg-zinc-100 dark:text-zinc-900"
                      >
                        <span className="block font-semibold">{a.name}{a.tier ? ` x${a.tier}` : ""}</span>
                        <span className="block text-zinc-300 dark:text-zinc-600">{ACHIEVEMENT_INFO[a.slug] ?? "GitHub achievement"}</span>
                      </span>
                    </motion.li>
                  ))}
                </ul>
              </div>
            </div>
          )}
          </div>
          {/* Streaks in one line across the card */}
          <dl className="grid grid-cols-3 gap-2">
            {(stats ? sideStats : Array.from({ length: 3 })).map((st, i) => {
              if (!st) return <div key={i} className="h-[58px] animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800" />;
              const t = st as (typeof sideStats)[number];
              const Icon = t.icon;
              return (
                <motion.div
                  key={t.label}
                  initial={{ opacity: 0, transform: "translateY(8px)" }}
                  whileInView={{ opacity: 1, transform: "translateY(0px)" }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.15 + i * 0.08, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="min-w-0 rounded-xl bg-white/80 px-3 py-2.5 ring-1 ring-zinc-200/70 transition-shadow duration-300 hover:shadow-sm sm:px-3.5 dark:bg-zinc-900/60 dark:ring-zinc-800"
                >
                  <dt className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    <Icon aria-hidden="true" className="h-3 w-3" />
                    <span className="truncate">{t.label}</span>
                  </dt>
                  {/* Phones: the unit sits on its own line so "on Sep 4" is never cut; wider screens keep one line */}
                  <dd className="mt-1 font-mono text-[11px] leading-tight text-zinc-500 sm:truncate sm:text-[13px] sm:leading-normal dark:text-zinc-400">
                    <span className="block text-lg font-bold leading-tight text-zinc-900 sm:inline sm:leading-normal dark:text-zinc-100">
                      <CountUp value={t.value} />
                    </span>
                    <span className="hidden sm:inline"> </span>
                    <span className="whitespace-nowrap">{t.unit}</span>
                  </dd>
                </motion.div>
              );
            })}
          </dl>
        </div>

        {/* Heatmap: takes whatever height is left, so the card always fills its tile */}
        <div className="flex flex-1 flex-col justify-center border-t border-zinc-100 px-5 py-4 dark:border-zinc-800">
          {error ? (
            <p className="py-10 text-center font-mono text-xs text-zinc-500 dark:text-zinc-400">
              Couldn&apos;t load contributions right now.{" "}
              <a href={`https://github.com/${USERNAME}`} target="_blank" rel="noopener noreferrer" className="underline">
                View on GitHub ↗
              </a>
            </p>
          ) : !days ? (
            <div className="h-[120px] animate-pulse rounded-xl bg-zinc-50 dark:bg-zinc-900" />
          ) : (
            <>
              {/* Scrolls sideways only on phones; on wider screens the year fits */}
              <div ref={scrollRef} className="overflow-x-auto pb-1 [scrollbar-width:none] sm:overflow-visible [&::-webkit-scrollbar]:hidden">
                <motion.div
                  initial={{ clipPath: "inset(0 100% 0 0)", opacity: 0.4 }}
                  animate={cardInView ? { clipPath: "inset(0 0% 0 0)", opacity: 1 } : {}}
                  transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                  onMouseLeave={() => setActive(null)}
                  className="grid min-w-[560px] gap-[3px] sm:min-w-0"
                  style={{
                    gridTemplateColumns: `24px repeat(${weeks.length}, minmax(0, 1fr))`,
                    gridTemplateRows: "auto repeat(7, auto)",
                  }}
                >
                  {/* Month labels (row 1) */}
                  {months.map((m) => (
                    <span
                      key={m.col}
                      style={{ gridRow: 1, gridColumn: `${m.col + 2} / span 4` }}
                      className="pb-1 font-mono text-[10px] text-zinc-500 dark:text-zinc-400"
                    >
                      {m.text}
                    </span>
                  ))}

                  {/* Weekday labels (column 1, sticky on small screens) */}
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d, i) => (
                    <span
                      key={d}
                      style={{ gridRow: i + 2, gridColumn: 1 }}
                      className="sticky left-0 z-10 flex items-center bg-white pr-1 font-mono text-[9px] text-zinc-500 dark:bg-[#121214] dark:text-zinc-400"
                    >
                      {i % 2 === 1 ? d : ""}
                    </span>
                  ))}

                  {/* Day cells (built once, so hovering only updates the footer text) */}
                  {cells}
                </motion.div>
              </div>

              {/* Footer: selected day + legend */}
              <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="min-h-[16px] font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                  {active ? (
                    <>
                      <span className="font-bold text-zinc-900 dark:text-zinc-100">
                        {active.count} {active.count === 1 ? "contribution" : "contributions"}
                      </span>{" "}
                      on {fmtDay(active.date)}
                    </>
                  ) : (
                    "Hover or tap a day to see its contributions"
                  )}
                </p>
                <div className="flex items-center gap-1.5 font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                  Less
                  {levelClass.map((c, i) => (
                    <span key={i} className={`h-[10px] w-[10px] rounded-[3px] ${c}`} />
                  ))}
                  More
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
