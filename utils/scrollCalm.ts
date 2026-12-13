// utils/scrollCalm.ts
// Keeps scrolling smooth with a mouse. Cards and buttons slide under the still pointer while a page
// scrolls, and each one used to start (then undo) its hover effects: the browser redrew the whole
// page for them, up to once per frame. While the page scrolls, a clear shield over its content now
// takes the pointer; hover comes back a moment after the scroll stops. Touch screens are not affected.
// A shield and not pointer-events: none on the content: that restyles every element on the page each
// time a scroll starts or stops. The shield sits inside the scroll box, so the wheel still scrolls it.
//
// Which box scrolls: the window for the home page (".home-content"), or a full page's own scroll
// box, marked with data-page-scroll. Certifications has its own rule (cards lift on mouse moves only).

const SETTLE = 120; // ms without scrolling before hover returns

let calmed: HTMLElement | null = null;
let shield: HTMLDivElement | null = null;
let timer = 0;
let scrolling = false;

/** True while a page is being scrolled, by mouse or by finger: work that can wait should wait. */
export const isScrolling = () => scrolling;

/** True when nobody can see this part of the home page: a full page (Projects, Experience...) covers
 *  it, Certifications has taken its place, or the tab is in the background. Timers on the home page
 *  check this first: changing or measuring the hidden page made a full page stutter as it scrolled. */
export const isHomeCovered = (el: Element | null | undefined) =>
  document.hidden || !el || el.closest(".home-covered, .home-content.hidden") !== null;

function release() {
  window.clearTimeout(timer);
  if (scrolling) {
    scrolling = false;
    restHeavy();
  }
  if (shield) shield.style.display = "none";
  calmed = null;
}

function raise(box: HTMLElement) {
  if (!shield) {
    shield = document.createElement("div");
    shield.setAttribute("aria-hidden", "true");
    shield.style.cssText = "position:absolute;left:0;right:0;top:0;z-index:40;display:none";
  }
  // As tall as everything in the box, so it never has to move while scrolling
  shield.style.height = `${box.scrollHeight}px`;
  if (shield.parentNode !== box) box.appendChild(shield);
  shield.style.display = "block";
  calmed = box;
}

export function startScrollCalm() {
  const mouse = window.matchMedia("(hover: hover) and (pointer: fine)");

  const onScroll = (e: Event) => {
    const t = e.target;
    const box =
      t === document ? document.querySelector<HTMLElement>(".home-content") : t instanceof HTMLElement && t.matches("[data-page-scroll]") ? t : null;
    // Nothing to do for small scrollers inside the page (carousels, chat), or the home page while
    // Certifications has taken its place
    if (!box || !box.offsetParent) return;
    // The shield is for a mouse; on touch screens a tap must always reach the page
    if (mouse.matches && box !== calmed) {
      release();
      raise(box);
    }
    if (!scrolling) {
      scrolling = true;
      restHeavy();
    }
    window.clearTimeout(timer);
    timer = window.setTimeout(release, SETTLE);
  };

  // A click while the page is still gliding lands on the shield instead of the button: hand it over
  let pressedCalm = false;
  const onDown = (e: PointerEvent) => {
    pressedCalm = e.button === 0 && calmed !== null && e.target === shield;
    if (pressedCalm) release();
  };
  const onClick = (e: MouseEvent) => {
    if (!pressedCalm || !e.isTrusted) return;
    pressedCalm = false;
    const target = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("a, button, [role='button']");
    if (target && !target.contains(e.target as Node)) target.click();
  };

  document.addEventListener("scroll", onScroll, { capture: true, passive: true });
  document.addEventListener("pointerdown", onDown, { capture: true });
  document.addEventListener("click", onClick, { capture: true });
  return () => {
    document.removeEventListener("scroll", onScroll, { capture: true });
    document.removeEventListener("pointerdown", onDown, { capture: true });
    document.removeEventListener("click", onClick, { capture: true });
    release();
  };
}

/* ---------- Endless decorations ---------- */
// They hold still while off screen; the heavier ones (mascots, the "Built with" orbit) also while
// the page scrolls. Animations inside an SVG can't run on the GPU: each frame the browser lays out
// and paints the drawing again, which took its time away from the scroll.

const onScreen = new WeakMap<Element, boolean>();
const heavy = new Set<Element>();
let watcher: IntersectionObserver | null = null;

function updateRest(el: Element) {
  el.toggleAttribute("data-rest", onScreen.get(el) === false || (scrolling && heavy.has(el))); // app/globals.css
}

function restHeavy() {
  for (const el of heavy) {
    if (el.isConnected) updateRest(el);
    else heavy.delete(el);
  }
}

/** ref for a decoration that loops forever: paused while off screen. */
export function restOffscreen(el: Element | null) {
  if (!el) return;
  watcher ??= new IntersectionObserver((entries) => {
    for (const e of entries) {
      onScreen.set(e.target, e.isIntersecting);
      updateRest(e.target);
    }
  });
  watcher.observe(el);
}

/** ref for a heavier one: also paused while the page scrolls. */
export function restWhileScrolling(el: Element | null) {
  if (!el) return;
  heavy.add(el);
  restOffscreen(el);
}
