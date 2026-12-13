// components/ImageGuard.tsx
"use client";

import { useEffect } from "react";

/**
 * Keeps the site's photos view-only: no right-click "Open image in new tab" / "Save image",
 * no iOS/Android long-press menu, and no dragging a photo out into a new tab.
 * (Anything a browser shows can still be pulled from DevTools; this stops the everyday ways.)
 */
export default function ImageGuard() {
  useEffect(() => {
    const isMedia = (t: EventTarget | null) =>
      t instanceof Element && !!t.closest("img, picture, video, svg image, .protected-media");
    const block = (e: Event) => {
      if (isMedia(e.target)) e.preventDefault();
    };
    document.addEventListener("contextmenu", block);
    document.addEventListener("dragstart", block);
    return () => {
      document.removeEventListener("contextmenu", block);
      document.removeEventListener("dragstart", block);
    };
  }, []);
  return null;
}
