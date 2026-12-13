// components/TechIcon.tsx
import type { CSSProperties } from "react";
import { AudioWaveform, Flame, Music, PenTool, Webhook } from "lucide-react";
import type { TechFallback, TechItem } from "@/data/tech-stack";

const fallbackIcons: Record<TechFallback, { Icon: typeof Flame; hex: string }> = {
  audio: { Icon: AudioWaveform, hex: "8B5CF6" },
  api: { Icon: Webhook, hex: "0EA5E9" },
  design: { Icon: PenTool, hex: "A855F7" },
  flame: { Icon: Flame, hex: "F97316" },
  music: { Icon: Music, hex: "EC4899" },
};

/** Very dark brand colors (Next.js, GitHub…) would vanish in dark mode. */
function isVeryDark(hex: string) {
  const n = parseInt(hex, 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.06;
}

/** The brand color to use for hover accents (borders, glows). */
export function brandColor(item: TechItem) {
  const hex = item.hex ?? (item.fallback ? fallbackIcons[item.fallback].hex : "71717A");
  return isVeryDark(hex) ? "#71717A" : `#${hex}`;
}

/** Official logo in its brand color; line icon for tools without one. */
export default function TechIcon({
  item,
  className = "h-4 w-4",
  mono = false,
}: {
  item: TechItem;
  className?: string;
  /** Draw in the surrounding text color (always visible in light and dark mode, no filters). */
  mono?: boolean;
}) {
  if (mono && item.path) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" className={`${className} shrink-0`}>
        <path d={item.path} />
      </svg>
    );
  }

  if (item.path && item.hex) {
    const dark = isVeryDark(item.hex);
    const style: CSSProperties | undefined = dark ? undefined : { color: `#${item.hex}` };
    return (
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        fill="currentColor"
        style={style}
        className={`${className} shrink-0 ${dark ? "text-zinc-900 dark:text-zinc-100" : "dark:brightness-125"}`}
      >
        <path d={item.path} />
      </svg>
    );
  }

  if (item.fallback && mono) {
    const { Icon } = fallbackIcons[item.fallback];
    return <Icon aria-hidden="true" strokeWidth={2.25} className={`${className} shrink-0`} />;
  }

  if (item.fallback) {
    const { Icon, hex } = fallbackIcons[item.fallback];
    // Lifted in dark mode so saturated colours (purple, violet) do not sink into the dark tiles
    return <Icon aria-hidden="true" strokeWidth={2.25} style={{ color: `#${hex}` }} className={`${className} shrink-0 dark:brightness-150 dark:saturate-125`} />;
  }

  return null;
}
