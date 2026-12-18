"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";
import { isScrolling } from "@/utils/scrollCalm";

const groups = new Map<Element, string>();
const visible = new Set<Element>();
let hovered: Element | null = null;
let winners = new Set<Element>();
const listeners = new Set<() => void>();
let frame = 0;

function onTop(el: Element, r: DOMRect) {
  const x = Math.min(Math.max(r.left + r.width / 2, 0), window.innerWidth - 1);
  const y = Math.min(Math.max(r.top + r.height / 2, 0), window.innerHeight - 1);
  const top = document.elementFromPoint(x, y);
  return !!top && el.contains(top);
}

function pick() {
  frame = 0;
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
    window.addEventListener("scroll", onScroll, { capture: true, passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    setInterval(schedule, 1500);
  }
  return observer;
}

const SCROLLERS = ".phone-scroll, .gallery-pan";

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

  useEffect(() => {
    if (!el) return;
    el.querySelectorAll<HTMLElement>(SCROLLERS).forEach((t) => (playing ? resumeScroll(t) : glideHome(t)));
  }, [playing, el]);

  return playing;
}
