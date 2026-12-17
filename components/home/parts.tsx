// components/home/parts.tsx
// Small pieces shared by the home page's sections.
import type { MouseEvent, ReactNode } from "react";

/** A plain left click, which the page answers itself; Ctrl/Cmd/middle click still opens a new tab. */
export const onPlainClick = (run: () => void) => (e: MouseEvent) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  e.preventDefault();
  run();
};

const LEAF = "M0 -4C2.1 -2.6 2.1 2.6 0 4C-2.1 2.6 -2.1 -2.6 0 -4Z";
const LEAF_MID = "M0 -4.3C2.3 -2.8 2.3 2.8 0 4.3C-2.3 2.8 -2.3 -2.8 0 -4.3Z";

/** Three laurel leaves beside a word; `right` is the mirrored one after it. */
export function Leaf({ right = false }: { right?: boolean }) {
  return (
    <svg className={right ? "leaf leaf-r" : "leaf"} viewBox="0 0 13 22" aria-hidden="true">
      <path d={LEAF} transform="translate(8 5) rotate(46)" />
      <path d={LEAF_MID} transform="translate(4.6 11) rotate(14)" />
      <path d={LEAF} transform="translate(8 17) rotate(-30)" />
    </svg>
  );
}

/** A section's name, with an optional link at the end of the line. */
export function Heading({ children, link }: { children: ReactNode; link?: ReactNode }) {
  return (
    <h2>
      <span>{children}</span>
      {link}
    </h2>
  );
}

/** A real link to a section page (search engines follow it) that opens it in place. */
export function PageLink({
  href,
  onOpen,
  className = "see-all",
  children,
}: {
  href: string;
  onOpen: () => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a href={href} className={className} onClick={onPlainClick(onOpen)}>
      {children}
    </a>
  );
}
