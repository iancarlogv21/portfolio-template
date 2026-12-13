// components/TechStack.tsx
"use client";

import React, { type CSSProperties } from "react";
import { playSound } from "@/utils/sound";
import SectionLabel from "./SectionLabel";
import TechIcon, { brandColor } from "./TechIcon";
import { getTech } from "@/data/tech-stack";

interface TechStackProps {
  onOpenAllTech?: () => void;
}

/** [label shown here, name in the full stack list] */
export const stack: [string, string][] = [
  ["PHP", "PHP"],
  ["Laravel", "Laravel"],
  ["React", "React.js"],
  ["Next.js", "Next.js"],
  ["Vue.js", "Vue.js"],
  ["Node.js", "Node.js"],
  ["Python", "Python"],
  ["MongoDB", "MongoDB & NoSQL"],
  ["MySQL", "MySQL"],
  ["Tailwind CSS", "Tailwind CSS"],
  ["Flutter", "Flutter & Dart"],
  ["Supabase", "Supabase"],
  ["TypeScript", "TypeScript"],
];

export default function TechStack({ onOpenAllTech }: TechStackProps) {
  return (
    <section id="tech-stack" className="space-y-6">
      <div className="flex items-center justify-between">
        <SectionLabel>stack</SectionLabel>
        {onOpenAllTech && (
          <button
            onClick={() => {
              playSound('click');
              onOpenAllTech();
            }}
            className="text-xs font-mono text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 active:text-zinc-900 dark:active:text-zinc-100 transition uppercase tracking-wider cursor-pointer"
          >
            view all →
          </button>
        )}
      </div>

      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 p-6 shadow-sm">
        <div className="flex flex-wrap gap-2.5">
          {stack.map(([label, name]) => {
            const item = getTech(name);
            return (
              <span
                key={label}
                style={{ "--brand": brandColor(item) } as CSSProperties}
                className="group inline-flex cursor-default items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-xs text-zinc-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[color:var(--brand)] hover:bg-white hover:shadow-[0_8px_20px_-12px_var(--brand)] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-900"
              >
                <span className="transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
                  <TechIcon item={item} className="h-3.5 w-3.5" />
                </span>
                {label}
              </span>
            );
          })}
        </div>
      </div>
    </section>
  );
}
