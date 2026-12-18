"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useSoloPlay } from "@/utils/useSoloPlay";
import { phoneScroll, previewPan } from "@/utils/panKeyframes";
import { Lock } from "lucide-react";
import TechIcon from "./TechIcon";
import { getTech } from "@/data/tech-stack";
import { captureSrcSet, projectStatusLabel, smallSrcSet, type ProjectItem, type ProjectStatus } from "@/data/projects";

export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}

export function hostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function displayUrl(url: string) {
  try {
    const u = new URL(url);
    return (u.hostname.replace(/^www\./, "") + u.pathname).replace(/\/$/, "");
  } catch {
    return url;
  }
}

export function StatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-zinc-200 bg-white/95 px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900/90 dark:text-zinc-300">
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${
          status === "in-progress"
            ? "border border-zinc-500 dark:border-zinc-400"
            : "bg-zinc-900 dark:bg-zinc-100"
        }`}
      />
      {projectStatusLabel[status]}
    </span>
  );
}

export function AiBadge() {
  return (
    <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-zinc-200 bg-white/95 px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900/90 dark:text-zinc-300">
      AI
    </span>
  );
}

export function StackLogos({ stack, max = 5 }: { stack: string[]; max?: number }) {
  const shown = stack.slice(0, max);
  const extra = stack.length - shown.length;
  return (
    <div className="flex items-center gap-1.5">
      {shown.map((name) => (
        <span
          key={name}
          title={name}
          className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-50 ring-1 ring-zinc-200 dark:bg-zinc-800 dark:ring-zinc-700"
        >
          <TechIcon item={getTech(name)} className="h-4 w-4" />
          <span className="sr-only">{name}</span>
        </span>
      ))}
      {extra > 0 && <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">+{extra}</span>}
    </div>
  );
}

function SinglePreview({
  project,
  sizes = CARD_SIZES,
  className = "aspect-[16/10]",
  autoOnTouch = true,
  autoPlay = true,
  grow = false,
  bare = false,
}: {
  project: ProjectItem;
  className?: string;
  autoOnTouch?: boolean;
  autoPlay?: boolean;
  grow?: boolean;
  bare?: boolean;
  sizes?: string;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [dist, setDist] = useState(0);
  const [fit, setFit] = useState(false);
  const isTouch = useMediaQuery("(hover: none)");
  const inView = useSoloPlay(frameRef);
  const wantsAuto = (autoPlay || (autoOnTouch && isTouch)) && inView && dist > 0;
  const [finishing, setFinishing] = useState(false);
  const [wasAuto, setWasAuto] = useState(false);
  if (wantsAuto !== wasAuto) {
    setWasAuto(wantsAuto);
    if (!wantsAuto) setFinishing(true);
  }
  const auto = wantsAuto || finishing;

  const measure = useCallback(() => {
    const frame = frameRef.current;
    const img = imgRef.current;
    if (!frame || !img || !img.naturalWidth) return;
    const fullHeight = (frame.offsetWidth * img.naturalHeight) / img.naturalWidth;
    const overflow = fullHeight - frame.offsetHeight;
    const shouldScroll = overflow > frame.offsetHeight * 0.15;
    setFit(!shouldScroll);
    setDist(shouldScroll ? Math.round(overflow) : 0);
  }, []);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const ro = new ResizeObserver(measure);
    ro.observe(frame);
    if (imgRef.current?.complete) measure();
    return () => ro.disconnect();
  }, [measure]);

  const pan = previewPan(dist);
  const style = {
    ...pan.style,
    "--scroll": `-${dist}px`,
    "--dur": `${Math.min(7, Math.max(2, dist / 400))}s`,
  } as CSSProperties;

  return (
    <div
      className={`overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 ${
        grow ? "flex flex-1 flex-col" : ""
      }`}
    >
      {!bare && (
        <>
      <div className="flex items-center gap-2 border-b border-zinc-200 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900">
        <span aria-hidden="true" className="flex gap-1">
          <span className="h-2 w-2 rounded-full bg-zinc-300 dark:bg-zinc-700" />
          <span className="h-2 w-2 rounded-full bg-zinc-300 dark:bg-zinc-700" />
          <span className="h-2 w-2 rounded-full bg-zinc-300 dark:bg-zinc-700" />
        </span>
        <span className="mx-auto flex min-w-0 max-w-[75%] items-center gap-1.5 rounded-md bg-zinc-100 px-2.5 py-0.5 font-mono text-[10px] text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
          <Lock aria-hidden="true" className="h-2.5 w-2.5 shrink-0" />
          <span className="min-w-0 truncate [direction:rtl]">
            <bdi dir="ltr">{project.displayUrl ?? displayUrl(project.link)}</bdi>
          </span>
        </span>
        <span aria-hidden="true" className="w-[30px]" />
      </div>

        </>
      )}

      {auto && pan.keyframes}
      <div
        ref={frameRef}
        style={style}
        data-auto={auto ? "true" : "false"}
        className={`preview-frame relative overflow-hidden ${fit ? "bg-zinc-50 dark:bg-zinc-950" : ""} ${className}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={imgRef}
          src={project.src}
          srcSet={smallSrcSet(project.src)}
          sizes={sizes}
          alt={`${project.title} screenshot`}
          loading="lazy"
          decoding="async"
          onLoad={measure}
          onAnimationIteration={() => {
            if (!wantsAuto) setFinishing(false);
          }}
          className={
            fit
              ? "absolute inset-0 m-auto h-auto max-h-[calc(100%-1.5rem)] w-auto max-w-[calc(100%-1.5rem)] rounded-md border border-zinc-300 shadow-sm transition-transform duration-500 ease-out [.preview-host:hover_&]:scale-[1.02] dark:border-zinc-700"
              : "preview-img absolute inset-x-0 top-0 h-auto w-full"
          }
        />
      </div>
    </div>
  );
}

type PreviewProps = {
  project: ProjectItem;
  className?: string;
  autoOnTouch?: boolean;
  autoPlay?: boolean;
  grow?: boolean;
  portrait?: boolean;
  bare?: boolean;
  sizes?: string;
};

const CARD_SIZES = "(min-width: 1024px) 340px, (min-width: 640px) 50vw, 100vw";

export function BrowserPreview(props: PreviewProps) {
  if (props.project.phoneScreen) return <PhonePreview {...props} />;
  return props.project.gallery?.length ? <GalleryPreview {...props} /> : <SinglePreview {...props} />;
}

const PHONE_W = 393;
const PHONE_H = 852;

function PhonePreview({ project, className = "aspect-[16/10]", grow = false, portrait = false, bare = false }: PreviewProps) {
  const whole = portrait || bare;
  const frameRef = useRef<HTMLDivElement>(null);
  const inView = useSoloPlay(frameRef);
  const screen = project.phoneScreen!;
  const visible = (PHONE_H / PHONE_W) / (screen.height / screen.width);
  const ps = phoneScroll(visible);

  return (
    <div
      className={`overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 ${
        grow ? "flex flex-1 flex-col" : ""
      }`}
    >
      {!whole && <BrowserChrome address={project.displayUrl ?? displayUrl(project.link)} />}

      <div
        ref={frameRef}
        data-paused={inView ? "false" : "true"}
        className={`relative overflow-hidden bg-gradient-to-b from-zinc-100 to-zinc-200/70 dark:from-zinc-900 dark:to-zinc-950 ${
          portrait ? "flex aspect-[4/5] items-center justify-center" : bare ? `flex items-center justify-center ${className}` : className
        } ${grow ? "flex-1" : ""}`}
      >
        <div
          className={`aspect-[393/852] rounded-[14%/6.5%] bg-white shadow-[0_0_0_5px_#18181b,0_0_0_6px_#52525b,0_20px_30px_-12px_rgba(24,24,27,0.4)] transition-transform duration-500 ease-out [.preview-host:hover_&]:-translate-y-1 ${
            whole ? "relative h-[90%]" : "absolute left-1/2 top-[9%] h-[135%] -translate-x-1/2"
          }`}
        >
          <div className="h-full w-full overflow-hidden rounded-[inherit]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={screen.src}
              srcSet={captureSrcSet(screen)}
              sizes="300px"
              alt={`${project.title} on a phone`}
              width={screen.width}
              height={screen.height}
              loading="lazy"
              decoding="async"
              draggable={false}
              style={ps.style}
              className="phone-scroll block h-auto w-full"
            />
            {ps.keyframes}
          </div>
          <span aria-hidden="true" className="absolute left-1/2 top-[1.6%] h-[3.2%] w-[30%] -translate-x-1/2 rounded-full bg-zinc-900" />

        </div>

      </div>
    </div>
  );
}

function BrowserChrome({ address }: { address: string }) {
  return (
    <div className="flex items-center gap-2 border-b border-zinc-200 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900">
      <span aria-hidden="true" className="flex gap-1">
        <span className="h-2 w-2 rounded-full bg-zinc-300 dark:bg-zinc-700" />
        <span className="h-2 w-2 rounded-full bg-zinc-300 dark:bg-zinc-700" />
        <span className="h-2 w-2 rounded-full bg-zinc-300 dark:bg-zinc-700" />
      </span>
      <span className="mx-auto flex min-w-0 max-w-[75%] items-center gap-1.5 rounded-md bg-zinc-100 px-2.5 py-0.5 font-mono text-[10px] text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
        <Lock aria-hidden="true" className="h-2.5 w-2.5 shrink-0" />
        <span className="min-w-0 truncate [direction:rtl]">
          <bdi dir="ltr">{address}</bdi>
        </span>
      </span>
      <span aria-hidden="true" className="w-[30px]" />
    </div>
  );
}

function GalleryPreview({ project, className = "aspect-[16/10]", grow = false, bare = false, sizes = CARD_SIZES }: PreviewProps) {
  const slides = project.gallery ?? [];
  const frameRef = useRef<HTMLDivElement>(null);
  const inView = useSoloPlay(frameRef);
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const paused = hovered || !inView;
  const slide = slides[index];
  const seconds = slide?.seconds ?? 3.5;

  const next = () => setIndex((i) => (i + 1) % slides.length);

  return (
    <div
      className={`overflow-hidden bg-zinc-100 dark:bg-zinc-900 ${
        bare ? "rounded-2xl ring-1 ring-zinc-900/[0.06] dark:ring-white/10" : "rounded-xl border border-zinc-200 dark:border-zinc-800"
      } ${grow ? "flex flex-1 flex-col" : ""}`}
    >
      {!bare && <BrowserChrome address={slide?.path ?? project.displayUrl ?? displayUrl(project.link)} />}

      <div
        ref={frameRef}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        data-paused={paused ? "true" : "false"}
        style={{ "--slide-dur": `${seconds}s` } as CSSProperties}
        className={`gallery-frame relative overflow-hidden bg-zinc-50 dark:bg-zinc-950 ${className}`}
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={index}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={slide.src}
              srcSet={smallSrcSet(slide.src)}
              sizes={sizes}
              loading="lazy"
              decoding="async"
              alt={`${project.title}: ${slide.label}`}
              draggable={false}
              className={
                slide.pan
                  ? "gallery-pan absolute inset-x-0 top-0 h-auto w-full"
                  : "gallery-zoom h-full w-full object-cover object-top"
              }
            />
          </motion.div>
        </AnimatePresence>

        <span
          key={`timer-${index}`}
          aria-hidden="true"
          onAnimationEnd={next}
          className="seg-fill pointer-events-none absolute left-0 top-0 h-px opacity-0"
        />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-3 bg-gradient-to-t from-black/70 via-black/35 to-transparent px-3 pb-2.5 pt-10">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={slide.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="min-w-0"
            >
              {(() => {
                const [role, screen] = slide.label.includes(" · ")
                  ? slide.label.split(" · ")
                  : ["", slide.label];
                return (
                  <>
                    {role && (
                      <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/65">{role}</p>
                    )}
                    <p className="truncate text-[13px] font-semibold leading-tight text-white">{screen}</p>
                  </>
                );
              })()}
            </motion.div>
          </AnimatePresence>

        </div>
      </div>
    </div>
  );
}

