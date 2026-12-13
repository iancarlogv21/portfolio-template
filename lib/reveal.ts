// lib/reveal.ts
// One shared "reveal on scroll" for the whole portfolio: each block rises a little and
// fades in as it scrolls into view (once). No blur: animating a blur filter on a large block
// repaints it every frame, which made scrolling stutter. Spread onto a motion element:
//   <motion.section {...reveal()} />   or   <motion.div {...reveal(0.1)} />
// Devices set to reduce motion skip it (see [data-reveal] in globals.css).

export const revealEase = [0.16, 1, 0.3, 1] as const;

export function reveal(delay = 0, y = 28) {
  return {
    "data-reveal": "",
    // "transform" (not y) so framer-motion runs it on the GPU (Web Animations API)
    initial: { opacity: 0, transform: `translateY(${y}px)` },
    whileInView: { opacity: 1, transform: "translateY(0px)" },
    // Starts a touch before the block is fully on screen, so it's settled by the time you read it
    viewport: { once: true, amount: 0.15, margin: "0px 0px -8% 0px" },
    transition: { duration: 0.9, ease: revealEase, delay },
  } as const;
}
