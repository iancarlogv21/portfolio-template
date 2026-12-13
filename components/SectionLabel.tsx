// components/SectionLabel.tsx
import type { ReactNode } from "react";

/** Shared section heading: `// 02 — projects` */
export default function SectionLabel({
  index,
  id,
  children,
}: {
  index?: string;
  id?: string;
  children: ReactNode;
}) {
  return (
    <h2
      id={id}
      className="font-mono text-xs lowercase tracking-wider text-zinc-500 sm:text-sm dark:text-zinc-400"
    >
      <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
        {"//"}
      </span>{" "}
      {index && (
        <>
          <span className="text-zinc-500 dark:text-zinc-500">{index}</span>
          <span aria-hidden="true"> — </span>
        </>
      )}
      {children}
    </h2>
  );
}
