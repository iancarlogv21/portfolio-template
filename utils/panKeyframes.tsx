import type { CSSProperties } from "react";

const EASE = "animation-timing-function:cubic-bezier(0.65,0,0.35,1)";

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
