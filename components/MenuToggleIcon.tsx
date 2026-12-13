// components/MenuToggleIcon.tsx
// Three lines that smoothly turn into an X (and back) when `open` changes.

export default function MenuToggleIcon({ open }: { open: boolean }) {
  const line =
    "absolute left-0 h-[1.5px] w-4 rounded-full bg-current transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]";
  return (
    <span aria-hidden="true" className="relative block h-4 w-4">
      <span className={`${line} top-[3px] ${open ? "translate-y-[4.75px] rotate-45" : ""}`} />
      <span className={`${line} top-[7.75px] ${open ? "scale-x-0 opacity-0" : ""}`} />
      <span className={`${line} top-[12.5px] ${open ? "-translate-y-[4.75px] -rotate-45" : ""}`} />
    </span>
  );
}
