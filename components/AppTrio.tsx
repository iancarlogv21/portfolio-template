// components/AppTrio.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { glideHome, resumeScroll, useSoloPlay } from "@/utils/useSoloPlay";
import { ArrowRight, ArrowUpRight, Globe } from "lucide-react";
import { captureSrcSet, type ProjectItem } from "@/data/projects";
import { phoneScroll } from "@/utils/panKeyframes";
import { AiBadge, StatusBadge, useMediaQuery } from "./ProjectCards";

// iPhone screen shape the mobile captures were taken at
const PHONE_RATIO = 852 / 393;
const ease = [0.22, 1, 0.36, 1] as const;

/**
 * One phone, built to look like real hardware: metal band with real depth on the
 * sides, side buttons, black bezel, Dynamic Island and a soft glass reflection.
 * Plays the app's demo video if there is one, otherwise glides through its mobile page.
 * Only the phone in the middle moves; the others hold still.
 */
function Phone({ app, playing, onDone }: { app: ProjectItem; playing: boolean; onDone?: () => void }) {
  const screen = app.phoneScreen!;
  const visible = PHONE_RATIO / (screen.height / screen.width);
  const ps = phoneScroll(visible);
  const style = ps.style;
  const videoRef = useRef<HTMLVideoElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  // Only the phone in front moves: it starts from the top, and glides back up when it steps aside
  useEffect(() => {
    const v = videoRef.current;
    if (v) {
      if (playing) v.play().catch(() => {});
      else v.pause();
    }
    const img = imgRef.current;
    if (img) {
      if (playing) resumeScroll(img);
      else glideHome(img);
    }
  }, [playing]);

  return (
    <div
      data-paused={playing ? "false" : "true"}
      // Real iPhone 15 Pro body: 71.6 x 146.6 mm
      style={{ aspectRatio: "71.6 / 146.6" }}
      className="relative h-full"
    >
      {/* Metal band */}
      <div className="absolute inset-0 rounded-[17%/8.3%] bg-gradient-to-br from-zinc-300 via-zinc-500 to-zinc-300 p-[1%] shadow-[0_18px_22px_-14px_rgba(24,24,27,0.4)] dark:from-zinc-500 dark:via-zinc-700 dark:to-zinc-500">
        {/* Bezel */}
        <div className="h-full w-full rounded-[16%/7.8%] bg-zinc-950 p-[2.6%]">
          {/* Screen */}
          <div className="relative h-full w-full overflow-hidden rounded-[14%/6.6%] bg-white">
            {app.phoneVideo ? (
              <video
                ref={videoRef}
                src={app.phoneVideo}
                poster={screen.src}
                muted
                loop={!onDone}
                onEnded={() => {
                  onDone?.();
                  videoRef.current?.play().catch(() => {});
                }}
                playsInline
                preload="metadata"
                aria-label={`${app.title} demo`}
                className="h-full w-full object-cover object-top"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={screen.src}
                srcSet={captureSrcSet(screen)}
                // Phones: the 450px copy (iOS Safari leaves very tall images blank when memory runs short)
                sizes="(max-width: 639px) 34vw, 260px"
                alt={`${app.title} on a phone`}
                width={screen.width}
                height={screen.height}
                // Below the first screen: downloads as it comes near (these three were ~780 KB on a phone)
                loading="lazy"
                decoding="async"
                draggable={false}
                style={style}
                ref={imgRef}
                // One full pass (down the page and back to the top) is done: let the next phone step in
                onAnimationIteration={() => playing && onDone?.()}
                className="phone-scroll block h-auto w-full select-none"
              />
            )}
            {!app.phoneVideo && ps.keyframes}
            {/* Dynamic Island */}
            <span aria-hidden="true" className="absolute left-1/2 top-[1.6%] h-[3.6%] w-[33%] -translate-x-1/2 rounded-full bg-black" />
            {/* Glass reflection */}
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.22)_0%,rgba(255,255,255,0.06)_28%,transparent_42%)]" />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Three shipped apps as phones side by side: the focused one stands in the middle,
 * the others lean back on each side. Tap a side phone to bring it forward,
 * tap the middle one for details. Rotates on its own until someone interacts.
 */
export default function AppTrio({
  apps,
  onOpen,
  start = 1,
}: {
  apps: ProjectItem[];
  onOpen: (p: ProjectItem) => void;
  /** Index of the app shown in the middle first. */
  start?: number;
}) {
  const [active, setActive] = useState(start);
  const [touched, setTouched] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useSoloPlay(ref, "apps");
  // Phones show one app at a time
  const narrow = useMediaQuery("(max-width: 639px)");
  const n = apps.length;
  const current = apps[active];

  // Auto-rotate while visible, until the visitor picks one: the next phone steps in
  // only after the front one has shown its whole page (see Phone's onDone)
  const advance = () => {
    if (!touched && inView) setActive((i) => (i + 1) % n);
  };

  const pick = (i: number) => {
    setTouched(true);
    if (i === active) onOpen(apps[i]);
    else setActive(i);
  };

  // -1 left, 0 middle, 1 right (wraps around)
  const offsetOf = (i: number) => {
    let d = i - active;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  };

  return (
    <article className="group flex h-full flex-col gap-3">
      {/* Stage */}
      <motion.div
        ref={ref}
        data-paused={inView ? "false" : "true"}
        // Swipe left/right to switch apps (handy on phones, where only one shows)
        onPanEnd={(_, info) => {
          if (Math.abs(info.offset.x) < 40 || Math.abs(info.offset.x) < Math.abs(info.offset.y)) return;
          setTouched(true);
          setActive((i) => (i + (info.offset.x < 0 ? 1 : -1) + n) % n);
        }}
        className="relative aspect-[5/6] touch-pan-y overflow-hidden sm:aspect-[16/11] sm:[mask-image:linear-gradient(to_right,transparent,#000_6%,#000_94%,transparent)] lg:aspect-auto lg:flex-1"
        style={{ perspective: 1400 }}
      >
        {apps.map((app, i) => {
          const d = offsetOf(i);
          const center = d === 0;
          return (
            <motion.button
              key={app.id}
              type="button"
              onClick={() => pick(i)}
              aria-label={center ? `Open details for ${app.title}` : `Show ${app.title}`}
              initial={false}
              // Phones: one at a time, the others slide out of view. Wider screens: all three, close together
              animate={{
                x: `${-50 + d * (narrow ? 140 : 96)}%`,
                // Phones get no 3D at all: iOS Safari can blank out rounded screens inside 3D transforms
                rotateY: center || narrow ? 0 : d < 0 ? 22 : -22,
                // The front phone stays flat so its text renders crisp
                rotateX: center || narrow ? 0 : 2,
                scale: center ? 1 : 0.84,
                opacity: narrow && !center ? 0 : 1,
              }}
              transition={{ type: "spring", stiffness: 210, damping: 26 }}
              style={{ zIndex: center ? 10 : 5 }}
              className={`absolute left-1/2 top-[2%] h-[90%] cursor-pointer outline-none transition-[filter] duration-300 focus-visible:ring-2 focus-visible:ring-zinc-400 ${
                center ? "" : "pointer-events-none grayscale-[35%] hover:grayscale-0 sm:pointer-events-auto"
              }`}
            >
              <Phone app={app} playing={center && inView} onDone={center ? advance : undefined} />
              {/* App icon badge */}
              {app.icon && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={app.icon}
                  alt=""
                  width={44}
                  height={44}
                  className={`absolute -bottom-[3%] left-1/2 w-[30%] max-w-[52px] -translate-x-1/2 rounded-[24%] shadow-[0_8px_20px_-8px_rgba(24,24,27,0.45)] ring-1 ring-black/5 transition-transform duration-300 ${
                    center ? "scale-100" : "scale-90"
                  }`}
                />
              )}
            </motion.button>
          );
        })}
      </motion.div>

      {/* Info row for the app in the middle */}
      <div className="flex flex-col gap-2.5">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease }}
            className="flex min-w-0 items-center gap-2.5"
          >
            <h3 className="truncate text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              <button type="button" onClick={() => onOpen(current)} className="cursor-pointer text-left">
                {current.title}
              </button>
            </h3>
            <StatusBadge status={current.status} />
            {current.ai && <AiBadge />}
            <span className="hidden whitespace-nowrap font-mono text-[10px] uppercase tracking-widest text-zinc-500 sm:inline dark:text-zinc-400">
              {current.tag}
            </span>
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center gap-2 [&>a]:flex-1 [&>a]:justify-center [&>button]:flex-1 [&>button]:justify-center sm:[&>a]:flex-none sm:[&>button]:flex-none">
          <button
            type="button"
            onClick={() => onOpen(current)}
            className="group/details inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-zinc-200 bg-white px-3.5 py-2 font-mono text-[10px] uppercase tracking-wider text-zinc-900 transition hover:border-zinc-400 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-600 dark:hover:bg-zinc-800"
          >
            View details
            <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover/details:translate-x-0.5" />
          </button>
          <a
            href={current.link}
            target="_blank"
            rel="noopener noreferrer"
            className="group/btn inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-zinc-900 px-3.5 py-2 font-mono text-[10px] uppercase tracking-wider text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            <Globe className="h-3.5 w-3.5" />
            Live
            <ArrowUpRight className="h-3 w-3 transition-transform group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
          </a>

          {/* Quick switch between the three */}
          <div className="ml-auto flex items-center gap-1.5">
            {apps.map((app, i) =>
              app.icon ? (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => {
                    setTouched(true);
                    setActive(i);
                  }}
                  aria-label={`Show ${app.title}`}
                  aria-pressed={i === active}
                  className={`cursor-pointer rounded-[9px] transition ${i === active ? "opacity-100" : "opacity-45 grayscale hover:opacity-80"}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={app.icon} alt="" width={26} height={26} className="h-[26px] w-[26px] rounded-[8px]" />
                </button>
              ) : null
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
