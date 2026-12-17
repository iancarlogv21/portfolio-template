// components/home/ProjectFan.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { Code2, Globe } from "lucide-react";
import { portfolioItems, type ProjectItem } from "@/data/projects";
import { Leaf, onPlainClick } from "./parts";
import { pageZoom } from "@/utils/pageZoom";
import { playSound } from "@/utils/sound";

// Every project with a `card` in data/projects.ts, in that order
const CARDS = portfolioItems.flatMap((item) => (item.card ? [{ item, card: item.card }] : []));
const N = CARDS.length;

/** How far a card is from the front one: -1, 0 or 1; 2 and -2 are out of sight (the list goes around). */
const place = (i: number, front: number) => {
  const d = (i - front + N) % N;
  return Math.max(-2, Math.min(2, d > N / 2 ? d - N : d));
};

/** The project's icon, or its first letter when it has none. */
function ProjectIcon({ item }: { item: ProjectItem }) {
  return item.icon ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={item.icon} alt="" />
  ) : (
    <span className="card-letter" aria-hidden="true">
      {item.title.charAt(0)}
    </span>
  );
}

/** Project cards held like a hand of cards: click a side card, drag, swipe or use the arrow keys. */
export default function ProjectFan({ onOpenProject }: { onOpenProject: (id: string) => void }) {
  const [front, setFront] = useState(0);
  const fan = useRef<HTMLDivElement>(null);
  const step = (by: number) => setFront((f) => (f + by + N) % N);

  // Dragging moves the front card straight from the pointer, without React in between
  useEffect(() => {
    const el = fan.current;
    if (!el) return;
    let startX: number | null = null;
    let dx = 0;
    let moved = false;
    // The front card and its resting place, read once per drag
    let card: HTMLElement | null = null;
    let rest = "";

    const down = (e: PointerEvent) => {
      if (e.button) return;
      startX = e.clientX;
      dx = 0;
      moved = false;
    };
    const move = (e: PointerEvent) => {
      if (startX === null) return;
      dx = (e.clientX - startX) / pageZoom(el);
      if (!moved && Math.abs(dx) > 6) {
        moved = true;
        card = el.querySelector<HTMLElement>('.card[data-p="0"]');
        if (card) {
          const now = getComputedStyle(card).transform;
          rest = now === "none" ? "" : now;
        }
        el.classList.add("drag");
      }
      // Straight on the card: a variable on the fan made the browser restyle all the cards per move
      if (moved && card) {
        const d = Math.max(-170, Math.min(170, dx));
        card.style.transform = `translateX(${d}px) ${rest} rotate(${d * 0.03}deg)`;
      }
    };
    const letGo = (turn: boolean) => {
      if (startX === null) return;
      startX = null;
      el.classList.remove("drag");
      if (card) {
        void card.offsetWidth; // transitions are back on: it glides from where it was let go
        card.style.transform = "";
      }
      if (turn && Math.abs(dx) > 56) {
        step(dx < 0 ? 1 : -1);
        playSound("click"); // a swipe is not a click, so the page's own click sound misses it
      }
      setTimeout(() => (moved = false));
    };
    const up = () => letGo(true);
    const cancel = () => letGo(false);
    // The end of a drag is not a click on a link or a side card
    const click = (e: MouseEvent) => {
      if (!moved) return;
      e.preventDefault();
      e.stopPropagation();
    };
    const noDrag = (e: DragEvent) => e.preventDefault();

    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    el.addEventListener("click", click, true);
    el.addEventListener("dragstart", noDrag);
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
      el.removeEventListener("click", click, true);
      el.removeEventListener("dragstart", noDrag);
    };
  }, []);

  return (
    <div
      ref={fan}
      className="fan"
      tabIndex={0}
      role="group"
      aria-label="Projects. Use the left and right keys to switch."
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
    >
      {CARDS.map(({ item, card }, i) => {
        const at = place(i, front);
        const name = item.name ?? item.title;
        const live = item.status !== "in-progress";
        const tab = at === 0 ? 0 : -1;
        return (
          <article
            key={item.id}
            data-p={at}
            aria-label={name}
            inert={Math.abs(at) > 1}
            className={`card${Math.abs(at) === 1 ? " cursor-pointer" : ""}`}
            onClick={at === 0 ? undefined : () => setFront(i)}
          >
            <span className="card-mark" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {item.icon && <img className="card-mark-img" src={item.icon} alt="" />}
            </span>
            <div className="card-top">
              <span className="card-tag">
                <Leaf />
                {item.tag}
                <Leaf right />
              </span>
              <em className={live ? "is-live" : undefined}>{live ? "live" : "in progress"}</em>
            </div>
            <div className="card-app">
              <ProjectIcon item={item} />
              <div>
                <h3>{name}</h3>
                <i>{card.audience}</i>
              </div>
            </div>
            <p>{item.summary ?? item.desc}</p>
            <ul className="card-feats">
              {card.features.map(([Icon, a, b]) => (
                <li key={a}>
                  <Icon aria-hidden="true" strokeWidth={1.5} />
                  <span>
                    {a}
                    <br />
                    {b}
                  </span>
                </li>
              ))}
            </ul>
            <div className="card-links">
              <a href={item.link} target="_blank" rel="noopener noreferrer" className="btn" tabIndex={tab}>
                {item.linkType === "repo" ? (
                  <Code2 aria-hidden="true" strokeWidth={1.6} />
                ) : (
                  <Globe aria-hidden="true" strokeWidth={1.6} />
                )}
                {item.linkType === "repo" ? "View code" : "Visit site"}
              </a>
              <a href="/projects" tabIndex={tab} onClick={onPlainClick(() => onOpenProject(item.id))}>
                Details
              </a>
              <small>{[item.role, item.year].filter(Boolean).join(", ")}</small>
            </div>
          </article>
        );
      })}
    </div>
  );
}
