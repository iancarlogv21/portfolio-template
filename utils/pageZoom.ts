// utils/pageZoom.ts

/**
 * How much the page is scaled on computers (--zoom in app/globals.css). Mouse positions and
 * getBoundingClientRect() are in screen pixels; divide by this before using one in a style.
 */
export function pageZoom(el: Element) {
  return (el as Element & { currentCSSZoom?: number }).currentCSSZoom ?? 1;
}
