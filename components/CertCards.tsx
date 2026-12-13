// components/CertCards.tsx
"use client";

import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import type { CertLogo, Certification } from "@/data/certifications";
import { featuredCert } from "@/data/certifications";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { restOffscreen } from "@/utils/scrollCalm";

/** Issuer logo in its original colors (sits on a white tile in both themes). */
function Logo({ type }: { type: CertLogo }) {
  if (type === "generic") {
    // A plain seal for any issuer without its own logo here
    return (
      <svg viewBox="0 0 24 24" aria-label="Certificate" className="h-full w-full text-zinc-900 dark:text-zinc-100">
        <circle cx="12" cy="9.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="12" cy="9.5" r="3" fill="currentColor" />
        <path d="M8.2 14.6 6.6 22l5.4-2.6 5.4 2.6-1.6-7.4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    );
  }
  if (type === "google") {
    return (
      <svg viewBox="0 0 24 24" aria-label="Google" className="h-full w-full">
        <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z" />
        <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.13 0-5.78-2.11-6.73-4.96H1.19v3.15C3.18 21.31 7.27 24 12 24z" />
        <path fill="#FBBC05" d="M5.27 14.24c-.25-.72-.38-1.49-.38-2.24s.13-1.52.38-2.24V6.6H1.19C.43 8.15 0 9.92 0 12s.43 3.85 1.19 5.4l4.08-3.16z" />
        <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.27 0 3.18 2.69 1.19 6.6l4.08 3.16c.95-2.85 3.6-4.96 6.73-4.96z" />
      </svg>
    );
  }
  if (type === "cisco") {
    // Cisco's tile: white bridge bars and wordmark on navy. The wordmark is as big as the tile allows
    // (at 6.4 it was about 5px tall on the 32px tile: unreadable). A still drawing: no cost to scroll.
    const bars = [1.6, 2.8, 4.4, 2.8, 1.6, 2.8, 4.4, 2.8, 1.6];
    return (
      <svg viewBox="0 0 40 40" aria-label="Cisco" className="h-full w-full">
        <rect width="40" height="40" className="fill-[#0d2440] dark:fill-zinc-950" />
        {bars.map((h, i) => (
          <rect key={i} x={7.6 + i * 3} y={14 - h} width="1.7" height={h * 2 - 0.6} rx="0.85" fill="#fff" />
        ))}
        <text x="20" y="31" textAnchor="middle" fill="#fff" fontFamily="Arial, Helvetica, sans-serif" fontWeight="700" fontSize="10.5" textLength="32" lengthAdjust="spacingAndGlyphs">
          CISCO
        </text>
      </svg>
    );
  }
  if (type === "simplilearn") {
    // Simplilearn's mark: two orange strokes (one under a dot) and a blue one, as on its seal
    return (
      <svg viewBox="0 0 24 24" aria-label="Simplilearn" className="h-full w-full">
        <rect x="4.4" y="4" width="3.2" height="11" rx="1.6" fill="#F7941D" />
        <circle cx="12" cy="9.2" r="1.7" fill="#F7941D" />
        <rect x="10.4" y="12.6" width="3.2" height="9.4" rx="1.6" fill="#F7941D" />
        <rect x="16.4" y="2" width="3.2" height="14" rx="1.6" fill="#1E9BD7" />
      </svg>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/nav_logo.svg" alt="IBM" className="h-full w-full object-contain dark:invert" />
  );
}

/** The words around the featured certificate's seal, one letter per step of the circle. */
const SEAL_LETTERS = [...`Verified credential • ${featuredCert.short} • `.repeat(2)];

/** Light "diploma" card for the headline certificate: guilloche rings, a rotating seal, a double frame.
 *  `home`: a slightly shorter card for the home page, with a gentle tilt and a seal that stamps in. */
export function FeaturedCert({ home = false }: { home?: boolean }) {
  const c = featuredCert;
  // A gentle 3D tilt that follows the pointer (home page only, and never with reduced motion)
  const reduce = useReducedMotion();
  const tiltX = useSpring(useMotionValue(0), { stiffness: 150, damping: 18 });
  const tiltY = useSpring(useMotionValue(0), { stiffness: 150, damping: 18 });
  const tilt = home && !reduce;
  const onMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!tilt) return;
    const r = e.currentTarget.getBoundingClientRect();
    tiltY.set(((e.clientX - r.left) / r.width - 0.5) * 5);
    tiltX.set(-((e.clientY - r.top) / r.height - 0.5) * 5);
  };
  const onLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  return (
    <motion.a
      id={home ? undefined : `cert-${c.id}`}
      href={c.link}
      target="_blank"
      rel="noopener noreferrer"
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      // Same style on the server and in the browser (no hydration mismatch); onMove simply never tilts with reduced motion
      style={home ? { rotateX: tiltX, rotateY: tiltY, transformPerspective: 1000 } : undefined}
      className={`group relative block overflow-hidden rounded-2xl border border-zinc-200 bg-white text-zinc-900 shadow-sm transition-[border-color,box-shadow] duration-300 ease-out hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-700 dark:hover:shadow-black/30 ${home ? "px-6 pb-8 pt-6 sm:px-8 sm:py-7" : "p-6 sm:p-8"}`}
    >
      {/* Certificate frame: double inner border */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-2 rounded-xl border border-zinc-200 dark:border-zinc-700/70" />
      <span aria-hidden="true" className="pointer-events-none absolute inset-3.5 rounded-lg border border-dashed border-zinc-300/80 dark:border-zinc-700/60" />

      {/* Corner ornaments */}
      {[
        "left-5 top-5 border-l border-t",
        "right-5 top-5 border-r border-t",
        "left-5 bottom-5 border-l border-b",
        "right-5 bottom-5 border-r border-b",
      ].map((pos) => (
        <span
          key={pos}
          aria-hidden="true"
          className={`pointer-events-none absolute h-3 w-3 border-zinc-400 dark:border-zinc-500 ${pos}`}
        />
      ))}

      {/* Guilloche-style rings: on hover they turn and swell a little, very slowly */}
      <svg
        aria-hidden="true"
        viewBox="0 0 200 200"
        className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 text-zinc-300 transition-[rotate,scale] duration-[2800ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform group-hover:rotate-[38deg] group-hover:scale-[1.04] dark:text-zinc-700"
      >
        {Array.from({ length: 14 }).map((_, i) => (
          <ellipse
            key={i}
            cx="100"
            cy="100"
            rx={30 + i * 5}
            ry={90 - i * 4}
            transform={`rotate(${i * 13} 100 100)`}
            fill="none"
            stroke="currentColor"
            strokeWidth="0.7"
          />
        ))}
      </svg>

      {/* Microprint along the bottom of the frame, like the fine print on a real certificate (hidden on phones, where it would crowd the button) */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-12 bottom-[19px] hidden overflow-hidden whitespace-nowrap text-center font-mono text-[6px] leading-none uppercase tracking-[0.3em] text-zinc-300 sm:block dark:text-zinc-700"
      >
        {Array.from({ length: 4 }, () => `${featuredCert.course} · ${featuredCert.issuer}`).join(" · ")}
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-12 bottom-[17px] text-center font-mono text-[6px] leading-none uppercase tracking-[0.3em] text-zinc-300 sm:hidden dark:text-zinc-700"
      >
        {featuredCert.course} · {featuredCert.issuer}
      </span>

      <div className="relative flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
        <div className={`sm:max-w-[65%] ${home ? "space-y-3" : "space-y-4"}`}>
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-500 dark:text-zinc-400">
            Featured credential · {c.course}
          </p>
          <h3 className={`font-serif italic leading-tight ${home ? "text-2xl sm:text-[26px]" : "text-2xl sm:text-[28px]"}`}>
            {c.title}
          </h3>
          <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            {c.issuer} <span aria-hidden="true">·</span> No. {c.serial} <span aria-hidden="true">·</span> {c.issued}
          </p>
          {c.awardedFrom && (
            <p className="-mt-1.5 font-serif text-[13px] italic text-zinc-500 dark:text-zinc-400">
              Awarded from {c.awardedFrom}
            </p>
          )}
          <div className="pt-1">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 bg-zinc-50 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-zinc-900 transition-colors group-hover:border-zinc-400 group-hover:bg-white dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:group-hover:border-zinc-500 dark:group-hover:bg-zinc-700">
              Verify certificate
              <ArrowUpRight
                aria-hidden="true"
                className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </span>
          </div>
        </div>

        {/* Rotating seal around the crest; on the home page it stamps in when it scrolls into view */}
        <motion.div
          aria-hidden="true"
          // Not based on reduced motion: the server cannot know it, so the page would not match. Reduced motion just skips the stamp.
          initial={home ? { scale: 1.35, rotate: -12, opacity: 0 } : false}
          whileInView={{ scale: 1, rotate: 0, opacity: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.35 }}
          className="relative h-28 w-28 shrink-0 self-end sm:h-36 sm:w-36 sm:self-auto"
        >
          {/* The words are plain letters placed around the circle, not SVG text on a path: laid out
              while the home page was hidden under another page, Chrome left that text invisible */}
          <div
            ref={restOffscreen}
            className="absolute inset-0 text-zinc-500 [container-type:size] motion-safe:animate-[spin_24s_linear_infinite] dark:text-zinc-400"
          >
            <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
              <circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" strokeWidth="0.4" strokeDasharray="1 2" />
            </svg>
            {SEAL_LETTERS.map((ch, i) => (
              <span
                key={i}
                className="absolute inset-y-0 left-1/2 -ml-[0.5ch] w-[1ch] pt-[3.4cqw] text-center font-mono text-[6.6cqw] uppercase leading-none"
                style={{ transform: `rotate(${((i / SEAL_LETTERS.length) * 360 - 90).toFixed(2)}deg)` }}
              >
                {ch}
              </span>
            ))}
          </div>
          <div className="absolute inset-[22%] flex items-center justify-center rounded-full bg-white p-2.5 shadow-sm ring-1 ring-zinc-200 dark:ring-zinc-700">
            <Logo type={c.logo} />
          </div>
        </motion.div>
      </div>

    </motion.a>
  );
}

/* ---------- Simple cards for the Certifications page ---------- */

/** One certificate as a plain, light card: the issuer's logo, the title, issuer and date, and
 *  "Verify". No decoration or animation, so a long list scrolls smoothly on any device.
 *  Clicking opens the certificate PDF (or the online credential when there is no PDF). */
// One grain: a plump leaf shape, pointed at both ends.
const GRAIN = "M0,-4.6 C2.5,-2.7 2.55,1.9 0,4.6 C-2.55,1.9 -2.5,-2.7 0,-4.6Z";
const GRAINS = [
  "translate(7.6 5.9) rotate(30) scale(0.9)",
  "translate(3.4 13.1) rotate(-4) scale(0.84 0.76)",
  "translate(7.6 20.3) rotate(-30) scale(0.9)",
];

// A bracket of three grains set along a curve, with small gaps between them: ‹ . Light grey at rest; dark when the
// card is hovered.
function Bracket({ right = false }: { right?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 26"
      className={`h-[21px] w-[10px] fill-zinc-300 group-data-[lift]:fill-zinc-800 dark:fill-zinc-500 dark:group-data-[lift]:fill-zinc-100 ${right ? "-scale-x-100" : ""}`}
    >
      {GRAINS.map((t) => (
        <path key={t} d={GRAIN} transform={t} />
      ))}
    </svg>
  );
}

// Cards scattered like papers on a desk: each has its own small tilt and up-down offset and
// overlaps its neighbours a little. Hover straightens, lifts and enlarges one card.
// Smooth by design: the tilt is one static transform (painted once), hover animates only
// transform and opacity (GPU), and the entrance is a one-time CSS animation.
const TILTS = [-3.4, 2.6, -1.8, 3.8, -2.9, 1.6, -4.2, 3.1, -2.2, 4, -3.6, 1.9];
const DY = [7, -6, 4, -8, 2, 8, -5, 5, -7, 3, 6, -3];
const DX = [-4, 3, -2, 5, -5, 2, 4, -3, 3, -4, 1, -2];

export function CertCard({ cert, index = 0 }: { cert: Certification; index?: number }) {
  const i = index % TILTS.length;
  return (
    <a
      id={`cert-${cert.id}`}
      href={cert.pdf ?? cert.link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${cert.title}, ${cert.issuer}, ${cert.issued}. Verify certificate`}
      style={{ "--tilt": `${TILTS[i]}deg`, "--dy": `${DY[i]}px`, "--dx": `${DX[i]}px`, "--i": index } as CSSProperties}
      className="cert-card group relative -mx-2 -my-2 flex flex-col rounded-2xl text-zinc-900 outline-none focus-visible:z-20 focus-visible:ring-2 focus-visible:ring-zinc-400 hover:z-20 dark:text-zinc-100"
    >
      <span className="cert-in relative flex flex-1 flex-col">
        {/* Lifted shadow, drawn once and faded in on hover */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 shadow-[0_24px_40px_-16px_rgba(0,0,0,0.3),0_8px_16px_-8px_rgba(0,0,0,0.12)] transition-opacity duration-300 group-data-[lift]:opacity-100 dark:shadow-[0_24px_40px_-16px_rgba(0,0,0,0.95)]"
        />
        {/* Outer frame (first line) */}
        <span className="relative flex flex-1 flex-col rounded-2xl border border-zinc-200/80 bg-zinc-50 p-[5px] shadow-[0_6px_16px_-8px_rgba(0,0,0,0.14),0_1px_2px_rgba(0,0,0,0.04)] dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-[0_6px_16px_-8px_rgba(0,0,0,0.8)]">
          {/* The card itself (second line) */}
          <span className="relative flex min-h-[134px] flex-1 flex-col items-center overflow-hidden rounded-[11px] border border-zinc-200 bg-gradient-to-b from-white to-zinc-50 px-3 pb-2.5 pt-3 text-center sm:px-4 dark:border-zinc-700/80 dark:from-zinc-900 dark:to-zinc-900">
            {/* A soft light that sweeps across on hover (moves with transform only) */}
            <span aria-hidden="true" className="cert-shine pointer-events-none absolute inset-y-0 left-0 w-2/3" />
            {/* Logo, title and issuer, centered in the space above Verify */}
            <span className="relative flex flex-1 flex-col items-center justify-center">
              <span
                aria-hidden="true"
                className={
                  `flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] ring-1 ring-zinc-200 dark:bg-zinc-950 dark:ring-zinc-700/80 ${cert.logo === "cisco" ? "" : "p-1.5"}`
                }
              >
                <Logo type={cert.logo} />
              </span>
              <span className="mt-2.5 max-w-full shrink-0 text-balance wrap-break-word text-[12px] font-semibold leading-[1.3]">{cert.title}</span>
              {/* Issuer on two lines (e.g. Cisco / Python Institute): cleaner than one long line */}
              <span className="mt-1 flex max-w-full flex-col items-center font-mono text-[8.5px] uppercase leading-[1.6] tracking-[0.14em] text-zinc-400 dark:text-zinc-400">
                {cert.short.split(" · ").map((part) => (
                  // Stays on one line when it fits; on narrow phones it wraps instead of being cut off
                  <span key={part} className="max-w-full text-balance wrap-break-word">
                    {part}
                  </span>
                ))}
              </span>
            </span>
            <span className="relative flex items-center gap-2 pt-2.5 font-mono text-[8.5px] uppercase tracking-[0.2em] text-zinc-400 group-data-[lift]:text-zinc-800 dark:text-zinc-400 dark:group-data-[lift]:text-zinc-100">
              <Bracket />
              Verify
              <Bracket right />
            </span>
          </span>
        </span>
      </span>
    </a>
  );
}
