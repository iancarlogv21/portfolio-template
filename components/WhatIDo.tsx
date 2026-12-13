// components/WhatIDo.tsx
"use client";

import { useState, type ComponentType, type SVGProps } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowUpRight,
  Code,
  Palette,
  Plus,
  Smartphone,
  Sparkles,
  TestTubeDiagonal,
} from "lucide-react";
import SectionLabel from "./SectionLabel";

export type Service = {
  id: string;
  title: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  desc: string;
  tags: string[];
  details: string[];
  featured?: boolean;
  /** Project modal category to open, if there are matching projects. */
  category?: string;
};

export const services: Service[] = [
  {
    id: "ai",
    title: "Generative AI",
    icon: Sparkles,
    featured: true,
    desc: "AI features built right into web apps, from assistants that answer questions to tools that write, summarize and explain.",
    tags: ["LLM APIs", "Gemini", "AI Chatbots", "Python"],
    details: [
      "Chatbots and assistants that know your product and data",
      "Content, summary, and extraction features built on LLM APIs",
      "Prompts tuned and tested so answers stay accurate and on-topic",
    ],
  },
  {
    id: "web",
    title: "Websites & Apps",
    icon: Code,
    desc: "Full-stack web apps and dashboards, from the database to the UI, built to load fast and scale.",
    tags: ["Next.js", "Laravel", "Node.js", "MongoDB", "MySQL"],
    details: [
      "Management systems, portals, and admin dashboards",
      "REST APIs, auth, and database design",
      "Responsive, accessible interfaces with Tailwind CSS",
    ],
    category: "websites-apps",
  },
  {
    id: "mobile",
    title: "Progressive Web Apps",
    icon: Smartphone,
    desc: "Web apps you can install on your phone, with a home screen icon and a full-screen, app-like feel.",
    tags: ["PWA", "Next.js", "Supabase"],
    details: [
      "Installable on iPhone and Android, no app store needed",
      "Mobile-first UI with smooth, app-like interactions",
      "One codebase for phone and desktop",
    ],
  },
  {
    id: "python-testing",
    title: "Dev Tools",
    icon: TestTubeDiagonal,
    desc: "Command-line tools in Python, and learning to test my own apps.",
    tags: ["Python", "Testing", "CLI Tools"],
    details: [
      "Python packages and CLI tools, published to PyPI",
      "Learning end-to-end testing on my deployed web apps",
      "Practicing clear, reproducible bug reports",
    ],
    category: "console-application",
  },
  {
    id: "design",
    title: "Design",
    icon: Palette,
    desc: "Landing pages, brand visuals, and web layouts that hold the same standard as the code behind them.",
    tags: ["UI Design", "Landing Pages", "Branding"],
    details: [
      "Landing pages and product portals",
      "Visual identity and promotional graphics",
      "Design that is ready to hand off and build",
    ],
    category: "design",
  },
];

interface WhatIDoProps {
  onOpenProjects?: (category: string) => void;
}

export default function WhatIDo({ onOpenProjects }: WhatIDoProps) {
  const [openId, setOpenId] = useState<string | null>("ai");

  return (
    <MotionConfig reducedMotion="user">
    <section aria-labelledby="what-i-do-title" className="w-full">
      {/* Header (matches the other section headers) */}
      <div className="flex items-center justify-between pb-3">
        <SectionLabel id="what-i-do-title">what i do</SectionLabel>
        <span className="hidden font-mono text-[10px] uppercase tracking-wider text-zinc-500 sm:block dark:text-zinc-400">
          tap a row to expand
        </span>
      </div>

      <ul className="border-t border-zinc-200 dark:border-zinc-800">
        {services.map((service) => {
          const isOpen = openId === service.id;
          const Icon = service.icon;
          const panelId = `what-i-do-panel-${service.id}`;

          return (
            <li
              key={service.id}
              className="border-b border-zinc-200 dark:border-zinc-800"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? null : service.id)}
                className="group relative flex w-full cursor-pointer items-start gap-3 px-1 py-4 text-left transition-colors duration-300 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 dark:hover:bg-zinc-900/50 sm:gap-4 sm:px-3"
              >
                {/* Icon tile */}
                <span
                  className={
                    "relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-all duration-300 group-hover:-rotate-6 group-hover:scale-110 " +
                    (isOpen
                        ? "icon-glow border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                        : "border-zinc-200 bg-white text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300")
                  }
                >
                  {/* Only the open row is highlighted, with a soft continuous glow */}
                  <Icon aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                </span>

                {/* Title + description */}
                <span className="min-w-0 flex-1 md:grid md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.5fr)] md:gap-6">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-semibold tracking-tight text-zinc-900 transition-transform duration-300 group-hover:translate-x-1 dark:text-zinc-100">
                      {service.title}
                    </span>
                    {service.featured && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-zinc-300 bg-white px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                        <span className="relative flex h-1.5 w-1.5">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-zinc-900 opacity-50 dark:bg-zinc-100" />
                          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-zinc-900 dark:bg-zinc-100" />
                        </span>
                        Current focus
                      </span>
                    )}
                  </span>

                  <span className="mt-1.5 block md:mt-0.5">
                    <span className="block text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {service.desc}
                    </span>
                    <span className="mt-2.5 flex flex-wrap gap-1.5">
                      {service.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-zinc-200 bg-white/60 px-2 py-0.5 font-mono text-[10px] dark:bg-zinc-950/60 text-zinc-600 transition-colors group-hover:border-zinc-300 dark:border-zinc-800 dark:text-zinc-400 dark:group-hover:border-zinc-700"
                        >
                          {tag}
                        </span>
                      ))}
                    </span>
                  </span>
                </span>

                {/* Toggle */}
                <span
                  aria-hidden="true"
                  className={
                    "mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all duration-300 " +
                    (isOpen
                      ? "rotate-45 border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                      : "border-zinc-200 text-zinc-500 group-hover:border-zinc-400 group-hover:text-zinc-900 dark:border-zinc-800 dark:group-hover:border-zinc-600 dark:group-hover:text-zinc-100 dark:text-zinc-400")
                  }
                >
                  <Plus className="h-3 w-3" />
                </span>
              </button>

              {/* Expandable details */}
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={panelId}
                    key="panel"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="pb-5 pl-12 pr-1 sm:pl-[3.75rem] sm:pr-3">
                      <ul className="grid gap-2 sm:grid-cols-3">
                        {service.details.map((detail, i) => (
                          <motion.li
                            key={detail}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.05 + i * 0.06, duration: 0.3 }}
                            className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-[11px] leading-relaxed text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300"
                          >
                            {detail}
                          </motion.li>
                        ))}
                      </ul>

                      {service.category && onOpenProjects && (
                        <button
                          type="button"
                          onClick={() => onOpenProjects(service.category!)}
                          className="group/link mt-4 inline-flex cursor-pointer items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-zinc-500 transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
                        >
                          See related projects
                          <ArrowUpRight
                            aria-hidden="true"
                            className="h-3 w-3 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
                          />
                        </button>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </section>
    </MotionConfig>
  );
}
