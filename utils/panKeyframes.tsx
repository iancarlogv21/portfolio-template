// utils/panKeyframes.tsx
// Keyframes for the screenshots that glide through a page (phone previews, browser previews).
//
// Each screenshot travels its own distance. That used to be a CSS variable inside one shared
// @keyframes (translateY(var(--end))), but Chrome can't run an animation whose keyframes use a
// variable on the GPU: it recalculated the page's styles on every frame, for as long as a preview
// moved (most of the home page's work while idle). Here every distance gets its own keyframes with
// the numbers written in, so the GPU runs them. React puts each <style> in the <head> once (same href).
// The element picks its keyframes by name through a custom property (--ps / --pan): a variable in
// animation-name is fine, it is only keyframes that must be plain.

import type { CSSProperties } from "react";

const EASE = "animation-timing-function:cubic-bezier(0.65,0,0.35,1)";

/** Phone preview: glides down the page in six steps, pausing at each, then back to the top.
 *  `visible`: the share of the screenshot one screen shows (0–1). */
export function phoneScroll(visible: number) {
  const end = -Math.round((1 - visible) * 10000) / 100; // e.g. -82.12 (%)
  const name = `phone-scroll-${Math.round(-end * 100)}`;
  const at = (f: number) => `transform:translateY(${(end * f).toFixed(2)}%)`;
  const css =
    `@keyframes ${name}{` +
    `0%,8%{transform:translateY(0);${EASE}}` +
    `14%,20%{${at(0.16)};${EASE}}` +
    `26%,32%{${at(0.32)};${EASE}}` +
    `38%,44%{${at(0.48)};${EASE}}` +
    `50%,56%{${at(0.64)};${EASE}}` +
    `62%,68%{${at(0.8)};${EASE}}` +
    `74%,82%{${at(1)};${EASE}}` +
    `94%,100%{transform:translateY(0)}}`;
  return {
    style: { "--ps": name } as CSSProperties,
    keyframes: (
      <style href={name} precedence="medium">
        {css}
      </style>
    ),
  };
}

/** Browser preview: scrolls `dist` px down to the bottom, pauses, and back up. */
export function previewPan(dist: number) {
  const name = `preview-pan-${dist}`;
  const css = `@keyframes ${name}{0%,12%{transform:translateY(0)}50%,62%{transform:translateY(-${dist}px)}100%{transform:translateY(0)}}`;
  return {
    style: { "--pan": name } as CSSProperties,
    keyframes:
      dist > 0 ? (
        <style href={name} precedence="medium">
          {css}
        </style>
      ) : null,
  };
}
