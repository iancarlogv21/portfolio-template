"use client";

import { useEffect } from "react";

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
