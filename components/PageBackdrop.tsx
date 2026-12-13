// components/PageBackdrop.tsx
import Spotlight from "./Spotlight";

/**
 * The home page's background detail (dot grid, cursor spotlight, grain and top glow) for the
 * full-screen pages, so Projects, Experience, Stack and the rest share the same backdrop.
 * Sits behind the page's content: the page container is its own stacking context (fixed + z-index).
 */
export default function PageBackdrop() {
  return (
    <div aria-hidden="true" className="bg-layer pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="bg-detail absolute inset-0" />
      <Spotlight />
      <div className="bg-grain absolute inset-0" />
      <div className="bg-glow absolute -top-56 left-1/2 h-[34rem] w-[64rem] -translate-x-1/2" />
    </div>
  );
}
