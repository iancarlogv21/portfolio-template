// components/TechStackModal.tsx
"use client";

import React, { useMemo, useState } from "react";
import { MotionConfig, motion } from "framer-motion";
import MobileHeader from "@/components/MobileHeader";
import TechIcon from "@/components/TechIcon";
import { techCategories } from "@/data/tech-stack";
import { playSound } from "@/utils/sound";
import PageBackdrop from "./PageBackdrop";

interface TechModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenMobileMenu?: () => void;
  onNavigate?: (sectionId: string) => void;
}

const totalTools = techCategories.reduce((n, c) => n + c.items.length, 0);

export default function TechStackModal({
  isOpen,
  onOpenMobileMenu,
  onNavigate
}: TechModalProps) {
  const [active, setActive] = useState<string>("All");

  const visible = useMemo(
    () => techCategories.filter((c) => active === "All" || c.name === active),
    [active],
  );

  if (!isOpen) return null;

  const chips = [{ name: "All", count: totalTools }, ...techCategories.map((c) => ({ name: c.name, count: c.items.length }))];

  return (
    <MotionConfig reducedMotion="user">
    <div className="fixed inset-y-0 right-0 left-0 md:left-64 h-screen overflow-hidden z-[99999] bg-white dark:bg-zinc-950 flex flex-col animate-in fade-in duration-200">
      <PageBackdrop />

      {/* Mobile Global Header inside Modal */}
      {onOpenMobileMenu && onNavigate && (
        <div className="md:hidden">
          <MobileHeader
            onOpenMobileMenu={onOpenMobileMenu}
            onNavigate={onNavigate}
          />
        </div>
      )}

      {/* Own scroll area: overscroll stays inside, so the page behind never moves */}
      <div data-page-scroll className="relative flex-1 overflow-y-auto overscroll-contain p-6 md:p-12 pb-24 pt-4 md:pt-6">
        <div className="max-w-5xl mx-auto space-y-8">

          {/* Header */}
          <div className="flex flex-col gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-end sm:justify-between dark:border-zinc-800">
            <div>
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider dark:text-zinc-400">
                Archive · {totalTools} tools
              </span>
              <h2 className="text-lg font-mono font-bold text-zinc-900 dark:text-zinc-100">All Technical & Design Stack</h2>
            </div>

          </div>

          {/* Category filter chips */}
          {/* Phones: one row you can swipe; wider screens: chips wrap onto a second line so none is cut off */}
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] sm:flex-wrap sm:overflow-visible [&::-webkit-scrollbar]:hidden">
            {chips.map((chip) => {
              const isActive = active === chip.name;
              return (
                <button
                  key={chip.name}
                  type="button"
                  onClick={(e) => {
                    setActive(chip.name);
                    e.currentTarget.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
                  }}
                  className={`relative shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 font-mono text-[11px] transition-colors ${
                    isActive
                      ? "text-white dark:text-zinc-900"
                      : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="stack-chip"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-zinc-900 dark:bg-zinc-100"
                    />
                  )}
                  <span className="relative">
                    {chip.name} <span className="opacity-50">{chip.count}</span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Categories: plain elements (no per-card animation or blur); sections off screen skip rendering */}
          <div key={active} className="stack-fade space-y-10">
            {visible.map((cat) => (
              <div key={cat.name} className="stack-cat space-y-3">
                <div className="flex items-center gap-3">
                  <h3 className="text-[11px] font-mono uppercase tracking-widest text-zinc-500 dark:text-zinc-400">{cat.name}</h3>
                  <span aria-hidden="true" className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
                  <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                    {String(cat.items.length).padStart(2, "0")}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {cat.items.map((item) => (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => playSound("click")}
                      className="group relative flex cursor-pointer items-center gap-3 rounded-xl border border-zinc-200 bg-white p-3 text-left shadow-sm transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-zinc-400 active:scale-95 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600"
                    >
                      {/* Shadow drawn once and only faded in (opacity runs on the GPU; an animated
                          box-shadow would repaint on every frame) */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-xl opacity-0 shadow-[0_10px_26px_-14px_rgba(0,0,0,0.35)] transition-opacity duration-300 group-hover:opacity-100 dark:shadow-[0_10px_26px_-14px_rgba(0,0,0,0.9)]"
                      />
                      {/* Black and white logos: plain fills, no brand colors or filters */}
                      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-50 text-zinc-800 ring-1 ring-zinc-200 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 dark:bg-zinc-800 dark:text-zinc-200 dark:ring-zinc-700">
                        <TechIcon item={item} mono className="h-[18px] w-[18px]" />
                      </span>
                      <span className="relative font-mono text-xs leading-tight text-zinc-700 dark:text-zinc-300">
                        {item.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>

    </div>
    </MotionConfig>
  );
}
