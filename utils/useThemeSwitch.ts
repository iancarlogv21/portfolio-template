// utils/useThemeSwitch.ts
// Light/dark and sound on/off, for the top bar of every page.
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

/**
 * Theme: "system" (default) follows the device's light/dark setting live; "light" / "dark" are
 * explicit choices from the top bar and are remembered. Only the top bar shows the choice, so the
 * state lives here: kept in the page component, every switch re-rendered the whole portfolio
 * (about 50ms) right as the circle finished, a visible hitch. The colors come from the "dark" class.
 */
function useThemeMode() {
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    if (typeof window === "undefined") return "system";
    // Storage can be blocked (strict privacy settings, embedded views); fall back to the device setting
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

/**
 * The theme switch recolors every element at once, before the circle can start. Big blocks that
 * are entirely off the screen (about two thirds of the home page) are set aside for that moment:
 * content-visibility: hidden at their exact current size, so nothing moves and the browser skips
 * them until the sweep is over. They are then brought back a few per frame (unskipGradually).
 */
/** Blocks still waiting to be brought back after the last switch, nearest to the screen first. */
let pendingSkipped: { el: HTMLElement; size: number }[] = [];
let unskipFrame = 0;

function unskipNow(item: { el: HTMLElement }) {
  const { el } = item;
  el.classList.remove("theme-skip");
  el.style.containIntrinsicSize = el.dataset.skipSize ?? "";
  delete el.dataset.skipSize;
}

/** `cover`: on phones, the open menu fills the screen, so everything outside it is out of sight too. */
function skipOffscreen(cover: Element | null) {
  // A switch right after another: bring the last one's blocks back first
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
        // Under the phone menu the whole page is out of sight: set aside as one, and its parts too, so
        // they can still come back one by one after it (distance -1: it is the first to come back)
        if (hidden && !covered && size > 200) out.push({ el: child, size: 120, distance: -1, width: r.width, height: r.height });
        // Big blocks are split into their parts, so each can be brought back in its own frame
        // (not a grid of hundreds of tiny cells, like the GitHub chart: that is set aside whole)
        if (size > 200 && size / child.children.length > 15) walk(child, hidden);
        // Only blocks worth the trouble (a lone image or line of text costs nothing to restyle)
        else if (size > 15 && getComputedStyle(child).display !== "inline") {
          out.push({ el: child, size, distance: hidden ? 0 : r.top > bottom ? r.top - vh : -r.bottom, width: r.width, height: r.height });
        }
      } else {
        // On screen, or partly: look inside (a scrolling page can hold off-screen parts too)
        walk(child);
      }
    }
  };
  walk(document.body);
  const zoom = pageZoom(document.body);
  // Changed only now, after everything is measured: changing while measuring made the browser lay the
  // page out again for every block, which held up the start of the circle on phones
  for (const { el, width, height } of out) {
    el.dataset.skipSize = el.style.containIntrinsicSize;
    el.style.containIntrinsicSize = `${width / zoom}px ${height / zoom}px`;
    el.classList.add("theme-skip");
  }
  pendingSkipped = out.sort((a, b) => a.distance - b.distance);
}

/** After the sweep: the set-aside blocks come back a few at a time, one small restyle per frame. */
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

/** `menuOpen`: the phone's full-screen menu is showing, so it hides the page under it. */
export function useThemeSwitch(menuOpen = false) {
  const { themeMode, setThemeMode, isDarkMode } = useThemeMode();

  // A ref, not state: nothing on screen depends on it, and a re-render would delay the circle
  const sweeping = useRef(false);
  // The theme picked while the circle sweeps. Only the top bar shows it right away; the whole
  // page's React state follows once the sweep is done (re-rendering everything mid-sweep made
  // the circle stutter). The colors themselves switch at once through the "dark" class.
  const [shownMode, setShownMode] = useState<ThemeMode | null>(null);
  const activeMode = shownMode ?? themeMode;

  // Coordinate-driven circular ripple view transition
  const transitionTheme = (mode: ThemeMode, event?: MouseEvent<HTMLButtonElement>) => {
    if (sweeping.current || mode === activeMode) return;
    const newDark =
      mode === "system" ? window.matchMedia("(prefers-color-scheme: dark)").matches : mode === "dark";

    // Colors don't change (e.g. picking System while already matching): no animation needed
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
    // Phones: the theme buttons sit in the full-screen menu, which hides the page under it
    const menuCover =
      menuOpen && window.matchMedia("(max-width: 767px)").matches ? (event?.currentTarget.closest("aside") ?? null) : null;
    // The page holds still while the circle sweeps: the old theme is a frozen picture, so anything
    // still moving in the new one didn't line up along the circle's edge and looked shaky.
    // CSS animations pause through "theme-switching"; these are the ones started from JavaScript.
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
        // Flip the colors right now, inside the callback, so the "after" snapshot is already
        // the new theme (React state alone updates a moment later and caused a flash/jump).
        // Both classes change together, so the page's styles are worked out once, not twice.
        // Parts of the page outside the screen are left out of that work until the sweep ends.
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
              // Quick but with a soft start: a plain ease-out jumped about 100px per frame at the start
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

/** Sound on/off, remembered in this browser. */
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
