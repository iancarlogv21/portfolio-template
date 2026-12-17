// components/DeviceShowcase.tsx
"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useSoloPlay } from "@/utils/useSoloPlay";
import { captureSrcSet, type ProjectItem, type ScreenCapture } from "@/data/projects";
import { phoneScroll } from "@/utils/panKeyframes";
import DemoPlayer from "./DemoPlayer";
import { useMediaQuery } from "./ProjectCards";

// Desktop window screen shape and iPhone screen shape (CSS pixels)
const DESKTOP_RATIO = 10 / 16;
const PHONE_RATIO = 852 / 393;

/** The keyframes that glide a full-page capture through a screen of the given height/width ratio. */
function scrollFor(screen: ScreenCapture, ratio: number) {
  return phoneScroll(ratio / (screen.height / screen.width));
}

/** A screen that shows a muted looping recording, or glides through a full-page capture. */
function Screen({
  capture,
  video,
  ratio,
  delay = 0,
  alt,
}: {
  capture?: ScreenCapture;
  video?: string;
  ratio: number;
  delay?: number;
  alt: string;
}) {
  if (video) {
    return (
      <video
        src={video}
        poster={capture?.src}
        muted
        loop
        playsInline
        autoPlay
        preload="metadata"
        aria-label={alt}
        className="h-full w-full object-cover object-top"
      />
    );
  }
  if (!capture) return null;
  const ps = scrollFor(capture, ratio);
  return (
    <>
    {ps.keyframes}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img
      src={capture.src}
      srcSet={captureSrcSet(capture)}
      sizes={ratio === PHONE_RATIO ? "(max-width: 639px) 34vw, 300px" : "(max-width: 1023px) 66vw, 720px"}
      alt={alt}
      width={capture.width}
      height={capture.height}
      loading="lazy"
      decoding="async"
      draggable={false}
      style={{ ...ps.style, animationDelay: `${delay}s` } as CSSProperties}
      className="phone-scroll block h-auto w-full"
    />
    </>
  );
}

/**
 * A device's soft shadow, drawn as a gradient under it. A blurred box-shadow on these big frames
 * cost the GPU ~100ms when a project opened (it is drawn fresh each time); a gradient is nearly free.
 */
function DeviceShadow({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute rounded-[50%] bg-[radial-gradient(closest-side,rgba(24,24,27,0.28),rgba(24,24,27,0.1)_55%,transparent)] dark:bg-[radial-gradient(closest-side,rgba(0,0,0,0.7),rgba(0,0,0,0.25)_55%,transparent)] ${className}`}
    />
  );
}

/**
 * Clean device showcase: a desktop window and a tall phone side by side, both
 * scrolling through the live site, with the animated mascot. No labels or address bar.
 * Phones get the phone alone, large and portrait.
 */
export default function DeviceShowcase({ project, className = "" }: { project: ProjectItem; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useSoloPlay(ref);
  const isPhone = useMediaQuery("(max-width: 639px)");
  const intro = project.intro;

  // Start downloading the intro clip only once the showcase is within a screen or so of the viewport
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "800px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near]);
  const introSrc = (src: string) => (near ? src : undefined);

  // Pause recordings while off-screen
  useEffect(() => {
    ref.current?.querySelectorAll("video").forEach((v) => {
      if (inView && v.src) v.play().catch(() => {});
      else v.pause();
    });
  }, [inView, isPhone, near]);

  return (
    <div
      ref={ref}
      data-paused={inView ? "false" : "true"}
      className={`relative flex justify-center overflow-hidden rounded-2xl border py-10 sm:block sm:aspect-[16/9] sm:py-0 ${
        intro && !isPhone
          ? // Black like the clip's first frame, so it fades in with no flash
            "border-zinc-900 bg-black"
          : "border-zinc-200 bg-gradient-to-br from-zinc-50 via-white to-zinc-100 dark:border-zinc-800 dark:from-zinc-900 dark:via-zinc-950 dark:to-zinc-900"
      } ${className}`}
    >

      {/* Intro clip filling the whole showcase behind the phone (phones play it inside the phone instead) */}
      {intro && !isPhone && (
        <video
          src={introSrc(intro.desktop)}
          muted
          loop
          playsInline
          autoPlay
          preload="metadata"
          aria-label={`${project.title} intro`}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}

      {/* Desktop window (tablets and up) */}
      {project.desktopScreen && !intro && (
        <div className="absolute left-[5%] top-1/2 hidden w-[70%] -translate-y-1/2 transition-transform duration-500 ease-out group-hover:-translate-y-[calc(50%+4px)] sm:block">
        <DeviceShadow className="inset-x-[4%] top-[calc(100%-18px)] h-10" />
        <div className="relative overflow-hidden rounded-xl bg-white ring-1 ring-zinc-200 dark:ring-zinc-700">
          <div className="flex items-center gap-1.5 border-b border-zinc-100 bg-white px-3 py-2">
            <span className="h-2 w-2 rounded-full bg-zinc-200" />
            <span className="h-2 w-2 rounded-full bg-zinc-200" />
            <span className="h-2 w-2 rounded-full bg-zinc-200" />
          </div>
          {/* Recordings are 16:9: match them so nothing gets cropped off the sides */}
          <div className={`${project.desktopVideo ? "aspect-video" : "aspect-[16/10]"} overflow-hidden`}>
            <Screen capture={project.desktopScreen} video={project.desktopVideo} ratio={DESKTOP_RATIO} delay={-5} alt={`${project.title} on desktop`} />
          </div>
          {project.demoVideo && (
            <DemoPlayer src={project.demoVideo} poster={project.demoPoster} title={project.title} className="absolute bottom-3 left-3 z-10" />
          )}
        </div>
        </div>
      )}

      {/* Full product demo with sound: inside the desktop window, or bottom-left on phones */}
      {project.demoVideo && (
        <DemoPlayer
          src={project.demoVideo}
          poster={project.demoPoster}
          title={project.title}
          className={`absolute bottom-4 left-4 z-20 ${project.desktopScreen ? "sm:hidden" : ""}`}
        />
      )}

      {/* Phone: large and portrait on its own on phones, beside the desktop window on wider screens */}
      <div className={`${intro && isPhone ? "bg-black" : "bg-white"} relative aspect-[393/852] w-[62%] max-w-[300px] rounded-[14%/6.5%] isolate shadow-[0_0_0_6px_#18181b,0_0_0_7px_#52525b] transition-transform duration-500 ease-out sm:absolute sm:right-[6%] sm:top-1/2 sm:h-[88%] sm:w-auto sm:max-w-none sm:-translate-y-1/2 sm:group-hover:-translate-y-[calc(50%+6px)]`}>
        <DeviceShadow className="-z-10 inset-x-[6%] top-[calc(100%-6px)] h-9" />
        <div className="h-full w-full overflow-hidden rounded-[inherit]">
          {intro && isPhone ? (
            // No poster: the clip starts from black, so nothing flashes before it plays
            <video
              src={introSrc(intro.mobile)}
              muted
              loop
              playsInline
              autoPlay
              preload="metadata"
              aria-label={`${project.title} intro`}
              className="h-full w-full object-cover"
            />
          ) : (
            <Screen capture={project.phoneScreen} video={project.phoneVideo} ratio={PHONE_RATIO} alt={`${project.title} on a phone`} />
          )}
        </div>
        <span aria-hidden="true" className="absolute left-1/2 top-[1.6%] h-[3.2%] w-[30%] -translate-x-1/2 rounded-full bg-zinc-900" />

        {/* App icon, peeking over the phone's corner */}
        {project.icon && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.icon}
            alt=""
            width={64}
            height={64}
            className="absolute -left-[29%] top-[5%] w-[25%] rounded-[24%] shadow-[0_10px_30px_-10px_rgba(24,24,27,0.45)] ring-1 ring-black/5 sm:-left-[40%] sm:top-[4%] sm:w-[30%]"
          />
        )}
      </div>
    </div>
  );
}
