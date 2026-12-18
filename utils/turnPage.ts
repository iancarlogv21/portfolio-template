import { useCallback, useLayoutEffect, useRef } from "react";
import { flushSync } from "react-dom";

type Transition = { ready: Promise<void>; finished: Promise<void> };

let turning = 0;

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

export function useStable<A extends unknown[]>(fn: (...args: A) => void) {
  const latest = useRef(fn);
  useLayoutEffect(() => {
    latest.current = fn;
  });
  return useCallback((...args: A) => latest.current(...args), []);
}
