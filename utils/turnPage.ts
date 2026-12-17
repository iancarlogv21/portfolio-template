// utils/turnPage.ts
import { useCallback, useLayoutEffect, useRef } from "react";
import { flushSync } from "react-dom";

type Transition = { ready: Promise<void>; finished: Promise<void> };

let turning = 0;

/**
 * Changes page with a soft cross-fade (styles in app/globals.css). The browser holds a picture of the old
 * page while the new one is built, so the work of building it is never seen as a stutter.
 * Browsers without view transitions, and people who asked for less motion, get the new page at once.
 */
export function turnPage(change: () => void) {
  const doc = document as Document & { startViewTransition?: (update: () => void) => Transition };
  const root = document.documentElement;
  if (
    !doc.startViewTransition ||
    document.hidden ||
    root.classList.contains("theme-switching") ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    change();
    return;
  }
  const turn = ++turning;
  root.classList.add("page-turn");
  const done = () => {
    if (turn === turning) root.classList.remove("page-turn"); // not while a newer one is running
  };
  const transition = doc.startViewTransition(() => flushSync(change));
  transition.ready.catch(() => {}); // a newer turn skips this one: nothing went wrong
  transition.finished.then(done, done);
}

/** The same function for the life of the component, always running its latest version. */
export function useStable<A extends unknown[]>(fn: (...args: A) => void) {
  const latest = useRef(fn);
  useLayoutEffect(() => {
    latest.current = fn;
  });
  return useCallback((...args: A) => latest.current(...args), []);
}
