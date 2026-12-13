// components/DemoPlayer.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Play, X } from "lucide-react";

/**
 * "Watch demo" pill that opens the full product video (with sound and controls)
 * in a full-screen lightbox. Esc or a click outside closes it.
 */
export default function DemoPlayer({
  src,
  poster,
  title,
  className = "",
  onOpen,
}: {
  onOpen?: () => void;
  src: string;
  poster?: string;
  title: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    // Everything behind the lightbox rests while it is open: the page's looping animations
    // (data-demo-open, see globals.css) and the muted preview recordings. Only the demo plays.
    const root = document.documentElement;
    root.setAttribute("data-demo-open", "");
    const paused: HTMLVideoElement[] = [];
    document.querySelectorAll("video").forEach((v) => {
      if (v.closest(".demo-lightbox") || v.paused) return;
      v.pause();
      paused.push(v);
    });
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
      root.removeAttribute("data-demo-open");
      paused.forEach((v) => v.isConnected && v.play().catch(() => {}));
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={(e) => {
          e.stopPropagation();
          onOpen?.();
          setOpen(true);
        }}
        className={`group/play inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-zinc-900/85 py-1.5 pl-1.5 pr-3.5 font-mono text-[10px] uppercase tracking-wider text-white shadow-lg transition hover:bg-zinc-900 dark:bg-white/90 dark:text-zinc-900 dark:hover:bg-white ${className}`}
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-zinc-900 transition-transform duration-300 group-hover/play:scale-110 dark:bg-zinc-900 dark:text-white">
          <Play className="ml-px h-3 w-3 fill-current" />
        </span>
        <span className="sm:hidden">Demo</span>
        <span className="hidden sm:inline">Watch demo</span>
      </button>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setOpen(false)}
                role="dialog"
                aria-modal="true"
                aria-label={`${title} demo video`}
                // No backdrop blur: blurring the whole page behind (redone every frame) was what made opening lag
                className="demo-lightbox fixed inset-0 z-[100010] flex items-center justify-center bg-zinc-950/90 p-4 sm:p-10"
              >
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  // The video starts once the box has settled, so decoding never competes with the animation
                  onAnimationComplete={(def) => {
                    const v = videoRef.current;
                    if (v && (def as { opacity?: number }).opacity === 1 && v.paused) v.play().catch(() => {});
                  }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative w-full max-w-5xl will-change-transform"
                >
                  <video
                    ref={videoRef}
                    src={src}
                    poster={poster}
                    controls
                    playsInline
                    preload="auto"
                    className="aspect-video w-full rounded-xl bg-black shadow-2xl"
                  />
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close video"
                    className="absolute -top-11 right-0 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
