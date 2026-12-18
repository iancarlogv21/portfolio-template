export function pageZoom(el: Element) {
  return (el as Element & { currentCSSZoom?: number }).currentCSSZoom ?? 1;
}
