import type { MouseEvent, ReactNode } from "react";

export const onPlainClick = (run: () => void) => (e: MouseEvent) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  e.preventDefault();
  run();
};

const LEAF = "M0 -4C2.1 -2.6 2.1 2.6 0 4C-2.1 2.6 -2.1 -2.6 0 -4Z";
const LEAF_MID = "M0 -4.3C2.3 -2.8 2.3 2.8 0 4.3C-2.3 2.8 -2.3 -2.8 0 -4.3Z";

export function Leaf({ right = false }: { right?: boolean }) {
  return (
    <svg className={right ? "leaf leaf-r" : "leaf"} viewBox="0 0 13 22" aria-hidden="true">
      <path d={LEAF} transform="translate(8 5) rotate(46)" />
      <path d={LEAF_MID} transform="translate(4.6 11) rotate(14)" />
      <path d={LEAF} transform="translate(8 17) rotate(-30)" />
    </svg>
  );
}

export function Heading({ children, link }: { children: ReactNode; link?: ReactNode }) {
  return (
    <h2>
      <span>{children}</span>
      {link}
    </h2>
  );
}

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
