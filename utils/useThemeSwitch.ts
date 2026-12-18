"use client";

import { startTransition, useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { playSoundToggle } from "@/utils/sound";
import { pageZoom } from "@/utils/pageZoom";

export type ThemeMode = "system" | "light" | "dark";

function saveMode(mode: ThemeMode) {
  try {
    localStorage.setItem("theme_mode", mode);
    localStorage.removeItem("theme"); // old key: saved light/dark even without a choice
  } catch {}
}

function useThemeMode() {
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    if (typeof window === "undefined") return "system";
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("theme_mode");
    } catch {}
    return saved === "light" || saved === "dark" ? saved : "system";
  });

  const systemDark = useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia("(prefers-color-scheme: dark)");
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(prefers-color-scheme: dark)").matches,
    () => false
  );

  const isDarkMode = themeMode === "system" ? systemDark : themeMode === "dark";

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDarkMode);
  }, [isDarkMode]);

  useEffect(() => saveMode(themeMode), [themeMode]);

  return { themeMode, setThemeMode, isDarkMode };
}

let pendingSkipped: { el: HTMLElement; size: number }[] = [];
let unskipFrame = 0;

function unskipNow(item: { el: HTMLElement }) {
  const { el } = item;
  el.classList.remove("theme-skip");
  el.style.containIntrinsicSize = el.dataset.skipSize ?? "";
  delete el.dataset.skipSize;
}

function skipOffscreen(cover: Element | null) {
  cancelAnimationFrame(unskipFrame);
  pendingSkipped.forEach(unskipNow);
  const out: { el: HTMLElement; size: number; distance: number; width: number; height: number }[] = [];
  const vh = window.innerHeight;
  const top = -100;
  const bottom = vh + 100;
  const walk = (el: Element, covered = false) => {
    for (const child of el.children) {
      if (!(child instanceof HTMLElement)) continue;
      const r = child.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue; // not shown
      const hidden = cover !== null && !child.contains(cover) && !cover.contains(child);
      if (hidden || r.top > bottom || r.bottom < top) {
        const size = child.getElementsByTagName("*").length;
        if (hidden && !covered && size > 200) out.push({ el: child, size: 120, distance: -1, width: r.width, height: r.height });
        if (size > 200 && size / child.children.length > 15) walk(child, hidden);
        else if (size > 15 && getComputedStyle(child).display !== "inline") {
          out.push({ el: child, size, distance: hidden ? 0 : r.top > bottom ? r.top - vh : -r.bottom, width: r.width, height: r.height });
        }
      } else {
        walk(child);
      }
    }
  };
  walk(document.body);
  const zoom = pageZoom(document.body);
  for (const { el, width, height } of out) {
    el.dataset.skipSize = el.style.containIntrinsicSize;
    el.style.containIntrinsicSize = `${width / zoom}px ${height / zoom}px`;
    el.classList.add("theme-skip");
  }
  pendingSkipped = out.sort((a, b) => a.distance - b.distance);
}

function unskipGradually() {
  const step = () => {
    let budget = 120; // elements restyled per frame: a few milliseconds even on a slow phone
    do {
      const item = pendingSkipped.shift();
      if (!item) break;
      budget -= item.size;
      unskipNow(item);
    } while (pendingSkipped.length && pendingSkipped[0].size <= budget); // a big block gets a frame of its own
    if (pendingSkipped.length) unskipFrame = requestAnimationFrame(step);
  };
  unskipFrame = requestAnimationFrame(step);
}

export function useThemeSwitch(menuOpen = false) {
  const { themeMode, setThemeMode, isDarkMode } = useThemeMode();

  const sweeping = useRef(false);
  const [shownMode, setShownMode] = useState<ThemeMode | null>(null);
  const activeMode = shownMode ?? themeMode;

  const transitionTheme = (mode: ThemeMode, event?: MouseEvent<HTMLButtonElement>) => {
    if (sweeping.current || mode === activeMode) return;
    const newDark =
      mode === "system" ? window.matchMedia("(prefers-color-scheme: dark)").matches : mode === "dark";

    if (newDark === isDarkMode) {
      setThemeMode(mode);
      return;
    }

    const doc = document as Document & {
      startViewTransition?: (callback: () => void) => { ready: Promise<void>; finished: Promise<void> };
    };

    if (!doc.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setThemeMode(mode);
      return;
    }

    sweeping.current = true;

    const rect = event?.currentTarget.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;

    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const root = document.documentElement;
    const menuCover =
      menuOpen && window.matchMedia("(max-width: 767px)").matches ? (event?.currentTarget.closest("aside") ?? null) : null;
    let held: Animation[] = [];
    const finish = () => {
      root.classList.remove("theme-switching");
      unskipGradually();
      for (const a of held) if (a.playState === "paused") a.play();
      held = [];
      sweeping.current = false;
      startTransition(() => {
        setThemeMode(mode);
        setShownMode(null);
      });
    };

    try {
      const transition = doc.startViewTransition?.(() => {
        skipOffscreen(menuCover);
        root.classList.add("theme-switching");
        root.classList.toggle("dark", newDark);
        saveMode(mode); // now, not after the sweep: another page may be opened in the middle of it
        flushSync(() => setShownMode(mode));
        held = document
          .getAnimations()
          .filter((a) => a.playState === "running" && !(a instanceof CSSAnimation) && !(a instanceof CSSTransition));
        for (const a of held) a.pause();
      }) as { ready: Promise<void>; finished?: Promise<void> } | undefined;

      transition?.ready
        ?.then(() => {
          root.animate(
            {
              clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`],
            },
            {
              duration: 550,
              easing: "cubic-bezier(0.35, 0.1, 0.35, 1)",
              pseudoElement: "::view-transition-new(root)",
            }
          );
        })
        .catch(() => {});

      if (transition?.finished) transition.finished.then(finish, finish);
      else setTimeout(finish, 600);
    } catch {
      root.classList.toggle("dark", newDark);
      setThemeMode(mode);
      finish();
    }
  };

  return { activeMode, transitionTheme };
}

export function useMuted() {
  const [isMuted, setIsMuted] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      return localStorage.getItem('portfolio_muted') === 'true';
    } catch {
      return false; // storage blocked: sound stays on, nothing is remembered
    }
  });

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    try {
      localStorage.setItem('portfolio_muted', String(nextMuted));
    } catch {}
    playSoundToggle(!nextMuted);
  };

  return { isMuted, handleToggleMute };
}
