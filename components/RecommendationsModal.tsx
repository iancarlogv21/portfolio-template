// components/RecommendationsModal.tsx
"use client";

import React from "react";
import { MotionConfig, motion } from "framer-motion";
import { ArrowUpRight, Quote } from "lucide-react";
import MobileHeader from "@/components/MobileHeader";
import PageBackdrop from "./PageBackdrop";
import { recommendations, type Recommendation } from "@/data/recommendations";
import { site } from "@/data/site";

interface RecommendationsModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  onOpenMobileMenu?: () => void;
  onNavigate?: (sectionId: string) => void;
}

type Rec = Recommendation;

const ease = [0.22, 1, 0.36, 1] as const;

/** One recommendation: masonry card with a cursor spotlight, lift on hover and a fade-up entrance. */
function Card({ rec, index, featured = false }: { rec: Rec; index: number; featured?: boolean }) {
  // Spotlight follows the pointer (CSS variables, no re-render).
  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
  };

  return (
    <motion.figure
      initial={{ opacity: 0, transform: "translateY(24px)" }}
      whileInView={{ opacity: 1, transform: "translateY(0px)" }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.6, ease, delay: index * 0.08 }}
      onPointerMove={onMove}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border border-zinc-200 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-zinc-300 hover:shadow-[0_18px_40px_-24px_rgba(0,0,0,0.35)] dark:border-zinc-800 dark:hover:border-zinc-700 ${
        featured ? "bg-zinc-50/70 p-7 md:col-span-2 md:p-9 dark:bg-zinc-900/60" : "bg-white p-6 dark:bg-zinc-900/40"
      }`}
    >
      {/* Spotlight */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 [background:radial-gradient(260px_circle_at_var(--x,50%)_var(--y,50%),rgba(0,0,0,0.05),transparent_70%)] dark:[background:radial-gradient(260px_circle_at_var(--x,50%)_var(--y,50%),rgba(255,255,255,0.07),transparent_70%)]"
      />

      <div className="relative flex flex-1 flex-col">
        <Quote
          aria-hidden="true"
          className={`${featured ? "h-8 w-8" : "h-5 w-5"} rotate-180 text-zinc-300 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:scale-110 group-hover:text-zinc-900 dark:text-zinc-700 dark:group-hover:text-zinc-100`}
          strokeWidth={1.5}
        />
        <blockquote
          className={`mt-4 font-serif leading-relaxed text-zinc-700 dark:text-zinc-300 ${
            featured ? "text-xl md:text-[26px] md:leading-[1.5] text-zinc-800 dark:text-zinc-200" : "text-[15px]"
          }`}
        >
          {rec.text}
        </blockquote>

        <span aria-hidden="true" className="min-h-6 flex-1" />
        <figcaption className="flex items-center gap-3 border-t border-zinc-100 pt-4 dark:border-zinc-800">
          <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 font-mono text-[11px] font-bold text-zinc-700 transition-colors duration-300 group-hover:border-zinc-900 group-hover:bg-zinc-900 group-hover:text-white dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:group-hover:border-zinc-100 dark:group-hover:bg-zinc-100 dark:group-hover:text-zinc-900">
            {rec.initials}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold text-zinc-900 dark:text-zinc-100">{rec.name}</span>
            <span className="block text-[11px] leading-snug text-zinc-500">{rec.role}</span>
          </span>
        </figcaption>
      </div>
    </motion.figure>
  );
}

export default function RecommendationsModal({ isOpen, onOpenMobileMenu, onNavigate }: RecommendationsModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 left-0 md:left-64 h-screen overflow-hidden z-[99999] bg-white dark:bg-zinc-950 flex flex-col animate-in fade-in duration-200">
      <PageBackdrop />
      {/* Persistent Global Mobile Header */}
      {onOpenMobileMenu && onNavigate && (
        <div className="md:hidden shrink-0">
          <MobileHeader onOpenMobileMenu={onOpenMobileMenu} onNavigate={onNavigate} />
        </div>
      )}

      <MotionConfig reducedMotion="user">
        <div data-page-scroll className="relative flex-1 overflow-y-auto p-6 md:p-12 pb-24">
          <div className="mx-auto max-w-6xl">
            {/* Title */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease }}
              className="mb-10 space-y-2"
            >
              <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Archive · {String(recommendations.length).padStart(2, "0")} endorsements
              </span>
              <h2 className="font-mono text-xl font-bold text-zinc-900 dark:text-zinc-100">recommendations</h2>
              <p className="max-w-md text-sm leading-relaxed text-zinc-500">
                What teammates and project partners say about working with me.
              </p>
            </motion.div>

            {/* Bento: featured card spans two columns, the rest fill the grid, a closing card fills the last gap */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {recommendations.map((rec, i) => (
                <Card key={rec.name} rec={rec} index={i} featured={i === 0} />
              ))}
              <motion.a
                href={`mailto:${site.email}?subject=Recommendation`}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, transform: "translateY(24px)" }}
                whileInView={{ opacity: 1, transform: "translateY(0px)" }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.6, ease, delay: recommendations.length * 0.08 }}
                className="group relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-2xl border border-dashed border-zinc-300 p-6 transition-colors duration-300 hover:border-solid hover:border-zinc-400 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:border-zinc-500 dark:hover:bg-zinc-900/60"
              >
                <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  {String(recommendations.length + 1).padStart(2, "0")} — your turn
                </span>
                <span className="space-y-2">
                  <span className="block font-serif text-xl leading-snug text-zinc-800 dark:text-zinc-200">
                    Worked with me?
                  </span>
                  <span className="block text-sm text-zinc-500">
                    I&rsquo;d love to hear how it went. Leave a recommendation.
                  </span>
                </span>
                <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  write one
                  <ArrowUpRight size={14} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </motion.a>
            </div>
          </div>
        </div>
      </MotionConfig>
    </div>
  );
}
