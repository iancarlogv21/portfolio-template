// components/MomentsSection.tsx
"use client";

import { MotionConfig, motion } from "framer-motion";
import SectionLabel from "./SectionLabel";

// Your own photos in /public (replace the placeholders)
const moments = [
  { src: "/placeholder/photo-1.webp", title: "Portrait" },
  { src: "/placeholder/photo-2.webp", title: "Workspace" },
  { src: "/placeholder/photo-3.webp", title: "Out & About" },
  { src: "/placeholder/photo-4.webp", title: "Memories" },
];

const ease = [0.22, 1, 0.36, 1] as const;

/** `compact`: no header; square photos on phones, a short strip of four on wider screens (for a bento tile). */
export default function MomentsSection({ compact = false }: { compact?: boolean }) {
  return (
    <MotionConfig reducedMotion="user">
      <div className={compact ? "" : "space-y-6"}>
        <div className={`flex items-center justify-between ${compact ? "hidden" : ""}`}>
          <SectionLabel>personal &amp; moments</SectionLabel>
          <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            {String(moments.length).padStart(2, "0")} photos
          </span>
        </div>

        <div className={compact ? "grid grid-cols-2 gap-2.5 md:grid-cols-4" : "-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-4 md:gap-4 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden"}>
          {moments.map((m, i) => (
            // View-only: the photos don't open full screen
            <motion.div
              key={m.src}
              initial={{ opacity: 0, transform: "translateY(16px)" }}
              whileInView={{ opacity: 1, transform: "translateY(0px)" }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: i * 0.08, ease }}
              className={`protected-media group relative overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100 text-left dark:border-zinc-800 dark:bg-zinc-900 ${compact ? "aspect-square rounded-xl md:aspect-[4/3] xl:aspect-[16/10]" : "aspect-[4/5] w-[42%] shrink-0 snap-start sm:w-[30%] md:w-auto"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={m.src}
                alt={m.title}
                loading="lazy"
                draggable={false}
                style={{ objectPosition: (m as { position?: string }).position }}
                className="pointer-events-none h-full w-full object-cover grayscale transition-[transform,filter] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04] group-hover:contrast-[1.1]"
              />

              {/* Soft gradient + caption */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-70 transition-opacity duration-500 group-hover:opacity-100" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between p-3 sm:p-4">
                <div className="translate-y-1 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0">
                  <p className="font-mono text-[10px] text-white/60">{String(i + 1).padStart(2, "0")}</p>
                  <p className="font-mono text-xs uppercase tracking-wider text-white">{m.title}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </MotionConfig>
  );
}
