// components/AppMascots.tsx
// A project's icon tile on the Projects page: its own icon (floating gently), or its first letter.
"use client";

import type { ProjectItem } from "@/data/projects";

export default function AnimatedAppIcon({ project, className = "" }: { project: ProjectItem; className?: string }) {
  return project.icon ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={project.icon} alt="" width={96} height={96} className={`tech-float shrink-0 ring-1 ring-black/5 ${className}`} />
  ) : (
    <span
      aria-hidden="true"
      className={`tech-float flex shrink-0 items-center justify-center bg-zinc-900 font-mono text-2xl text-white dark:bg-zinc-100 dark:text-zinc-900 ${className}`}
    >
      {project.title.charAt(0)}
    </span>
  );
}
