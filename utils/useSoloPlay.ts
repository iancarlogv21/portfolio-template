// utils/useSoloPlay.ts
"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";
import { isScrolling } from "@/utils/scrollCalm";

/**
 * Only one preview per group animates at a time: the one under the mouse,
 * otherwise the visible, uncovered one closest to the middle of the screen.
 * Everything else holds still, so pages with many previews stay smooth and calm.
 */

const groups = new Map<Element, string>();
const visible = new Set<Element>();
let hovered: Element | null = null;
let winners = new Set<Element>();
const listeners = new Set<() => void>();
let frame = 0;

/** Not hidden behind a page or panel on top (e.g. the home page behind Projects). */
function onTop(el: Element, r: DOMRect) {
  const x = Math.min(Math.max(r.left + r.width / 2, 0), window.innerWidth - 1);
  const y = Math.min(Math.max(r.top + r.height / 2, 0), window.innerHeight - 1);
  const top = document.elementFromPoint(x, y);
  return !!top && el.contains(top);
}

function pick() {
  frame = 0;
  // Mid-scroll a shield covers the page (scrollCalm.ts) and the hit test below can't see past it:
  // choose once the scroll stops. Same for the light/dark sweep, which covers the page too: every
  // preview looked hidden, stopped and went back to its top in the middle of the sweep.
  if (isScrolling() || document.documentElement.classList.contains("theme-switching")) return schedule();
  const mid = window.innerHeight / 2;
  const best = new Map<string, { el: Element; d: number }>();
  visible.forEach((el) => {
    const r = el.getBoundingClientRect();
    if (!onTop(el, r)) return;
    const group = groups.get(el) ?? "default";
    const d = el === hovered ? -1 : Math.abs(r.top + r.height / 2 - mid);
    const cur = best.get(group);
    if (!cur || d < cur.d) best.set(group, { el, d });
  });
  const next = new Set([...best.values()].map((b) => b.el));
  const changed = next.size !== winners.size || [...next].some((el) => !winners.has(el));
  if (changed) {
    winners = next;
    listeners.forEach((l) => l());
  }
}

// At most every 120ms (not every frame): measuring each preview forces a layout and a hit test,
// which on every scroll frame made the home page stutter. Which preview plays needs no more precision.
function schedule() {
  if (!frame) frame = window.setTimeout(() => requestAnimationFrame(pick), 120);
}

function onScroll(e: Event) {
  const t = e.target;
  if (t === document || t === document.documentElement || !(t instanceof Node)) return schedule();
  for (const el of groups.keys()) if (t.contains(el)) return schedule();
}

let observer: IntersectionObserver | null = null;
function getObserver() {
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
        schedule();
      },
      { threshold: [0, 0.35] }
    );
    // Any scroll container (the project pages scroll inside a panel), but only one that holds a
    // preview: scrolling a page without previews (e.g. Certifications) must not re-measure them
    window.addEventListener("scroll", onScroll, { capture: true, passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    // Pages and panels opening or closing change what is on top
    setInterval(schedule, 1500);
  }
  return observer;
}

/** Scrolling layers inside previews (phone pages, tall gallery slides). Browser-page previews finish their own loop instead. */
const SCROLLERS = ".phone-scroll, .gallery-pan";

/** Stop a scrolling layer by gliding it back to the top, instead of freezing mid-page. */
const pendingResume = new WeakMap<HTMLElement, number>();

export function glideHome(t: HTMLElement) {
  cancelAnimationFrame(pendingResume.get(t) ?? 0); // a resume still waiting for its frame is called off
  const now = getComputedStyle(t).transform;
  t.style.animation = "none";
  if (!now || now === "none") return;
  t.style.transition = "none";
  t.style.transform = now;
  void t.offsetHeight; // apply the frozen position before animating from it
  t.style.transition = "transform 1.2s cubic-bezier(0.65, 0, 0.35, 1)";
  t.style.transform = "translateY(0)";
}

/** Hand a layer back to its CSS animation, which starts again from the top.
 *  The glide home (a transform transition) is taken off first, and the animation starts a frame
 *  later: started while the transition was still on the element, Chrome could not give the animation
 *  to the GPU ("incompatible animations") and ran it on the main thread for as long as it played,
 *  restyling the whole page every frame (most of the home page's work while idle). */
export function resumeScroll(t: HTMLElement) {
  t.style.transition = "none";
  t.style.transform = "";
  void t.offsetHeight; // the transition is gone before the animation starts
  cancelAnimationFrame(pendingResume.get(t) ?? 0);
  pendingResume.set(
    t,
    requestAnimationFrame(() => {
      t.style.transition = "";
      t.style.animation = "";
    })
  );
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/**
 * True while this element is the one preview allowed to animate in its group.
 * Previews in different groups (e.g. the home apps showcase) can play side by side.
 */
export function useSoloPlay(ref: RefObject<Element | null>, group = "default") {
  const [el, setEl] = useState<Element | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    setEl(node);
    groups.set(node, group);
    const io = getObserver();
    io.observe(node);
    const enter = () => {
      hovered = node;
      schedule();
    };
    const leave = () => {
      if (hovered === node) hovered = null;
      schedule();
    };
    node.addEventListener("mouseenter", enter);
    node.addEventListener("mouseleave", leave);
    return () => {
      io.unobserve(node);
      visible.delete(node);
      groups.delete(node);
      if (hovered === node) hovered = null;
      node.removeEventListener("mouseenter", enter);
      node.removeEventListener("mouseleave", leave);
      schedule();
    };
  }, [ref, group]);

  const playing = useSyncExternalStore(
    subscribe,
    () => el !== null && winners.has(el),
    () => false
  );

  // When another preview takes over, this one finishes by gliding back to the top
  useEffect(() => {
    if (!el) return;
    el.querySelectorAll<HTMLElement>(SCROLLERS).forEach((t) => (playing ? resumeScroll(t) : glideHome(t)));
  }, [playing, el]);

  return playing;
}
