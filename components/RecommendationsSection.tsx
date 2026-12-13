// components/RecommendationsSection.tsx
"use client";

import React from "react";
import { playSound } from "@/utils/sound";
import SectionLabel from "./SectionLabel";
import { recommendations } from "@/data/recommendations";

interface RecommendationsSectionProps {
  onOpenModal: () => void;
}

export { recommendations };

export default function RecommendationsSection({ onOpenModal }: RecommendationsSectionProps) {


  return (
    <section id="recommendations" className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <SectionLabel>recommendations</SectionLabel>
        <button
          onClick={() => {
            playSound('click');
            onOpenModal();
          }}
          className="text-[11px] sm:text-xs font-mono text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 active:text-zinc-900 dark:active:text-zinc-100 transition uppercase tracking-wider cursor-pointer whitespace-nowrap"
        >
          all recommendations →
        </button>
      </div>

      <div className="space-y-4">
        {recommendations.map((rec, i) => (
          <div key={i} className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 space-y-4 shadow-sm hover:border-zinc-400 dark:hover:border-zinc-600 active:border-zinc-500 transition">
            <p 
              className="font-serif text-sm md:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed"
             
            >
              &ldquo;{rec.text}&rdquo;
            </p>
            <div className="flex items-center gap-3 pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
              <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center font-mono text-xs font-bold text-zinc-900 dark:text-zinc-100">
                {rec.initials}
              </div>
              <div>
                <h3 className="font-bold text-xs text-zinc-900 dark:text-zinc-100">{rec.name}</h3>
                <p className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400">{rec.role}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}