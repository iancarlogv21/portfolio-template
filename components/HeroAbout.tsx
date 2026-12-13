// components/HeroAbout.tsx
"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import { ArrowUpRight, GraduationCap, MapPin, Rocket } from "lucide-react";
import { aiBrands } from "./ai-brands";
import TechIcon from "./TechIcon";
import { getTech } from "@/data/tech-stack";
import { site } from "@/data/site";
import { isHomeCovered, isScrolling, restOffscreen } from "@/utils/scrollCalm";

const links = site.links;
const buildingWords = site.buildingWords;

/** Tech chip with the real brand logo, always grayscale; lifts slightly on hover. */
function TechPill({ name }: { name: string }) {
  return (
    <span className="inline-flex -translate-y-px items-center gap-1.5 whitespace-nowrap rounded-full bg-zinc-100 px-2 align-middle text-[12px] font-medium leading-6 sm:px-2.5 sm:text-[13px] sm:leading-7 text-zinc-900 transition-colors duration-200 hover:bg-zinc-200 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800">
      <span aria-hidden="true" className="flex">
        <TechIcon item={getTech(name)} mono className="h-3.5 w-3.5" />
      </span>
      {name}
    </span>
  );
}

/** Inline chip that sits inside a sentence. */
function Pill({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span className="inline-flex -translate-y-px items-center gap-1.5 whitespace-nowrap rounded-full bg-zinc-100 px-2 align-middle text-[12px] font-medium leading-6 sm:px-2.5 sm:text-[13px] sm:leading-7 text-zinc-900 transition-colors duration-200 hover:bg-zinc-200 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800">
      <span aria-hidden="true" className="flex">
        {icon}
      </span>
      {children}
    </span>
  );
}

/** Overlapping AI logos, like stacked stickers. They fan out on hover / tap. */
function AiStack() {
  const [spread, setSpread] = useState(false);
  const tilt = [-8, 6, -5, 8];

  return (
    <button
      type="button"
      aria-label="Gemini, GitHub Copilot, Claude and ChatGPT"
      aria-pressed={spread}
      onClick={() => setSpread((v) => !v)}
      onMouseEnter={() => setSpread(true)}
      onMouseLeave={() => setSpread(false)}
      className="mx-1 inline-flex -translate-y-px cursor-pointer items-center align-middle"
    >
      {aiBrands.map(({ name, viewBox, paths }, i) => (
        <span
          key={name}
          title={name}
          style={{
            marginLeft: i === 0 ? 0 : spread ? 4 : -8,
            transform: `rotate(${spread ? 0 : tilt[i]}deg) translateY(${spread ? -2 : 0}px)`,
            zIndex: i + 1,
          }}
          className="relative flex h-6 w-6 items-center justify-center rounded-[7px] sm:h-7 sm:w-7 sm:rounded-[8px] bg-white text-zinc-900 shadow-[0_1px_2px_rgba(0,0,0,0.08)] ring-1 ring-zinc-200 transition-all duration-300 ease-out dark:bg-zinc-800 dark:text-zinc-100 dark:shadow-none dark:ring-zinc-950"
        >
          <svg
            viewBox={viewBox}
            aria-hidden="true"
            className="h-3.5 w-3.5 sm:h-4 sm:w-4"
            fill="currentColor"
          >
            {paths.map((d, j) => (
              <path key={j} d={d} />
            ))}
          </svg>
        </span>
      ))}
    </button>
  );
}

/** Cycles through what I'm currently building. The pill grows or shrinks to fit each word. */
function RotatingWord() {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [width, setWidth] = useState<number | null>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const word = buildingWords[index];

  useEffect(() => {
    if (reduceMotion) return;
    const id = setInterval(() => {
      // The pill's width changes with the word (a new layout): wait while the page scrolls or the
      // pill is off screen. Not at all while a full page covers the home page (checked first: measuring
      // the hidden page forces the browser to lay it out)
      if (isHomeCovered(measureRef.current)) return;
      const r = measureRef.current?.getBoundingClientRect();
      if (isScrolling() || !r || r.bottom < 0 || r.top > window.innerHeight) return;
      setIndex((i) => (i + 1) % buildingWords.length);
    }, 2400);
    return () => clearInterval(id);
  }, [reduceMotion]);

  // Measure the current word (again once the web font has loaded)
  useLayoutEffect(() => {
    const measure = () => {
      if (measureRef.current) setWidth(measureRef.current.offsetWidth);
    };
    measure();
    document.fonts?.ready.then(measure);
  }, [word]);

  return (
    <motion.span
      className="relative inline-block overflow-hidden whitespace-nowrap"
      initial={false}
      animate={width === null ? undefined : { width }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Hidden copy used only to measure the word's width */}
      <span ref={measureRef} aria-hidden="true" className="invisible absolute left-0 top-0 whitespace-nowrap">
        {word}
      </span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={word}
          initial={{ transform: "translateY(100%)", opacity: 0 }}
          animate={{ transform: "translateY(0%)", opacity: 1 }}
          exit={{ transform: "translateY(-100%)", opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="inline-block"
        >
          {word}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  );
}

/** Current local time (time zone from data/site.ts), refreshed every 30s. Empty on the server. */
function subscribeClock(onChange: () => void) {
  const id = setInterval(onChange, 30_000);
  return () => clearInterval(id);
}

function getLocalTime() {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: site.timeZone,
  }).format(new Date());
}

function LocalTime() {
  const time = useSyncExternalStore(subscribeClock, getLocalTime, () => "");
  return (
    <span className="inline-flex items-center gap-1.5">
      <MapPin aria-hidden="true" className="h-3.5 w-3.5" />
      {site.location}
      {time && (
        <>
          <span aria-hidden="true">·</span>
          <time className="tabular-nums">{time}</time>
        </>
      )}
    </span>
  );
}

const NAME = site.name;

/** Name fades in letter by letter on load. */
function AnimatedName() {
  return (
    <h1
      aria-label={NAME}
      className="font-mono text-[28px] font-normal leading-tight tracking-tight sm:text-4xl"
    >
      {/* Letters animate one by one; each word stays together so lines break between words */}
      {NAME.split(" ").map((word, w, words) => {
        const offset = words.slice(0, w).join(" ").length + (w > 0 ? 1 : 0);
        return (
          <span key={w} aria-hidden="true" className="inline-block whitespace-nowrap">
            {word.split("").map((char, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + (offset + i) * 0.03, duration: 0.4, ease: "easeOut" }}
                className="inline-block"
              >
                {char}
              </motion.span>
            ))}
            {w < words.length - 1 && <span className="inline-block w-[0.6ch]" />}
          </span>
        );
      })}
    </h1>
  );
}

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  },
};

export default function HeroAbout() {
  return (
    <MotionConfig reducedMotion="user">
      <motion.section
        id="about"
        variants={stagger}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 gap-y-5 border-b border-zinc-100 pb-12 lg:grid-cols-[320px_1fr] lg:items-start lg:gap-x-10 lg:gap-y-4 xl:grid-cols-[360px_1fr] dark:border-zinc-900"
      >
        {/* Profile photo: black-and-white dithered cutout (white dots in dark mode) */}
        <motion.div
          variants={rise}
          role="img"
          aria-label={site.name}
          className="col-start-1 row-start-1 w-[min(92vw,360px)] justify-self-center select-none lg:row-span-2 lg:mt-[42px] lg:w-full lg:self-start"
        >
          {/* Grayscale photo with a light dot texture: stays the same on Windows, phones and any zoom level */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={site.photo}
            alt=""
            width={360}
            height={276}
            draggable={false}
            fetchPriority="high"
            className="dither-img h-auto w-full"
          />
        </motion.div>

        {/* Header: badge + name */}
        <motion.div variants={stagger} className="col-start-1 row-start-2 min-w-0 space-y-3 lg:col-start-2 lg:row-start-1 lg:space-y-4">
          <motion.div variants={rise}>
            <div ref={restOffscreen} className="glow-border inline-flex items-center gap-2 rounded-full px-[9px] py-[5px] font-mono text-[10px] text-zinc-600 sm:px-[11px] sm:text-xs dark:text-zinc-400">
              <span aria-hidden="true" className="relative flex h-2 w-2">
                <span ref={restOffscreen} className="status-pulse absolute inset-0 rounded-full bg-zinc-900 dark:bg-zinc-100" />
                <span className="relative h-2 w-2 rounded-full bg-zinc-900 dark:bg-zinc-100" />
              </span>
              {site.status}
            </div>
          </motion.div>

          <motion.div variants={rise}>
            <AnimatedName />
          </motion.div>
        </motion.div>

        {/* Body: bio, links, details (full width on mobile, right column on desktop) */}
        <motion.div variants={stagger} className="col-start-1 row-start-3 max-w-[36rem] space-y-3 lg:col-start-2 lg:row-start-2 lg:self-start">

          <motion.p
            variants={rise}
            className="text-pretty text-[14px] leading-[2] text-zinc-600 max-[370px]:text-[13px] sm:text-[15px] sm:leading-[2.1] dark:text-zinc-400"
          >
            I&apos;m a full-stack web developer who builds modern web apps, mostly with{" "}
            <TechPill name="Next.js" />{" "}
            <TechPill name="TypeScript" /> and <TechPill name="Supabase" />.
          </motion.p>

          <motion.p
            variants={rise}
            className="text-pretty text-[14px] leading-[2] text-zinc-600 max-[370px]:text-[13px] sm:text-[15px] sm:leading-[2.1] dark:text-zinc-400"
          >
            Lately I&apos;ve been building AI-powered features with <AiStack /> for
            apps people actually use. Currently working on{" "}
            <Pill icon={<Rocket className="h-3.5 w-3.5" />}>
              <RotatingWord />
            </Pill>
            .
          </motion.p>

          <motion.div
            variants={rise}
            className="!mt-5 flex items-center gap-x-4 overflow-x-auto whitespace-nowrap border-t border-zinc-100 pt-4 font-mono text-[11px] text-zinc-500 [scrollbar-width:none] sm:gap-x-5 sm:text-xs dark:border-zinc-900 [&::-webkit-scrollbar]:hidden"
          >
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                {...(link.href.startsWith("http")
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className="group/link inline-flex shrink-0 items-center gap-0.5 transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
              >
                {link.label}
                <ArrowUpRight
                  aria-hidden="true"
                  className="h-3 w-3 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
                />
              </a>
            ))}
          </motion.div>

          <motion.div
            variants={rise}
            className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
          >
            <span className="inline-flex items-center gap-1.5">
              <GraduationCap aria-hidden="true" className="h-3.5 w-3.5" />
              {site.education}
            </span>
            <LocalTime />
          </motion.div>
        </motion.div>
      </motion.section>
    </MotionConfig>
  );
}
