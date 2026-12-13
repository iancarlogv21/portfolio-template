// components/ExperienceSection.tsx
"use client";

import React from "react";
import { ArrowRight } from "lucide-react";
import { playSound } from "@/utils/sound";
import SectionLabel from "./SectionLabel";
import { NowBadge, typeIcons } from "./ExperienceModal";
import { timeline } from "@/data/experience";

interface ExperienceSectionProps {
  onOpenModal: () => void;
}

/** Home page preview: the four latest milestones (credentials have their own section). */
const preview = timeline.filter((t) => t.type !== "credential").slice(0, 4);

export default function ExperienceSection({ onOpenModal }: ExperienceSectionProps) {
  const open = () => {
    playSound("click");
    onOpenModal();
  };

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <SectionLabel>experience</SectionLabel>
        <button
          onClick={open}
          className="text-xs font-mono text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 active:text-zinc-900 dark:active:text-zinc-100 transition uppercase tracking-wider cursor-pointer"
        >
          Full History →
        </button>
      </div>

      <ol className="relative rounded-2xl border border-zinc-200 bg-white p-2 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/40">
        {preview.map((item) => {
          const Icon = typeIcons[item.type];
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={open}
                className="group flex w-full cursor-pointer items-center gap-3 rounded-xl p-3 text-left transition-colors hover:bg-zinc-50 active:bg-zinc-100 sm:gap-4 dark:hover:bg-zinc-800/50 dark:active:bg-zinc-800"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-zinc-500 transition-colors group-hover:border-zinc-900 group-hover:bg-zinc-900 group-hover:text-white dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:group-hover:border-zinc-100 dark:group-hover:bg-zinc-100 dark:group-hover:text-zinc-900">
                  <Icon aria-hidden="true" className="h-4 w-4" />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                      {item.title}
                    </span>
                    {item.current && <NowBadge />}
                  </span>
                  <span className="block truncate font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                    {item.org}
                  </span>
                </span>

                <span className="shrink-0 font-mono text-xs text-zinc-500 dark:text-zinc-400">{item.year}</span>
                <ArrowRight
                  aria-hidden="true"
                  className="hidden h-3.5 w-3.5 shrink-0 -translate-x-1 text-zinc-500 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100 sm:block dark:text-zinc-400"
                />
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
