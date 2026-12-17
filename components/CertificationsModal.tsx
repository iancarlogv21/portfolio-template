// components/CertificationsModal.tsx
"use client";

import React, { useEffect } from "react";
import { CertCard } from "@/components/CertCards";
import { certCategories, featuredCert, totalCerts } from "@/data/certifications";
import { site } from "@/data/site";
import { ArrowUpRight } from "lucide-react";
import PageBackdrop from "./PageBackdrop";

interface CertificationsModalProps {
  isOpen?: boolean;
  onClose?: () => void;
}

/**
 * The Certifications page. Unlike the other full pages, it is not a fixed panel with its own
 * scroll box: it takes the home page's place in the layout (the home page is taken out while it
 * is open) and the whole browser page scrolls, the scrolling browsers make smoothest.
 */
export default function CertificationsModal({ isOpen }: CertificationsModalProps) {
  // Card lift: a card rises only when the mouse moves onto it (data-lift), never because it slid
  // under a still mouse while scrolling. While the page scrolls, the lifted card stays up as long
  // as the mouse is still over it and drops once it has moved away, so nothing jumps up and down.
  useEffect(() => {
    if (!isOpen) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let lifted: HTMLElement | null = null;
    let x = -1;
    let y = -1;
    const lift = (card: HTMLElement | null) => {
      if (card === lifted) return;
      lifted?.removeAttribute("data-lift");
      card?.setAttribute("data-lift", "");
      lifted = card;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      lift((e.target as Element | null)?.closest?.<HTMLElement>(".cert-card") ?? null);
    };
    const onScroll = () => {
      if (!lifted) return;
      const r = lifted.getBoundingClientRect();
      if (x < r.left || x > r.right || y < r.top || y > r.bottom) lift(null);
    };
    const onLeave = () => lift(null);
    document.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      document.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      lift(null);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="section-page in-page">
      <PageBackdrop />
      <div className="px-6 pb-24 pt-8 md:pt-12">
        <div className="page-column relative space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider dark:text-zinc-400">
                Archive · {totalCerts} credentials
              </span>
              <h2 className="font-mono text-xl font-bold text-zinc-900 dark:text-zinc-100">certifications</h2>
            </div>
            {/* Verified badges on Credly (set site.credly in data/site.ts) */}
            {site.credly && (
              <a
                href={site.credly}
                target="_blank"
                rel="noopener noreferrer"
                className="group/credly inline-flex items-center gap-1 pb-1 font-mono text-[11px] uppercase tracking-wider text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                Verified on Credly
                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5 transition-transform group-hover/credly:-translate-y-0.5 group-hover/credly:translate-x-0.5" />
              </a>
            )}
          </div>

          {certCategories.map((cat, ci) => (
            <section key={cat.name} className="space-y-4">
              <h3 className="font-mono text-[10px] uppercase tracking-[0.3em] text-zinc-500 dark:text-zinc-400">{cat.name}</h3>
              <div className="grid grid-cols-[repeat(2,minmax(0,200px))] px-2 py-5 sm:grid-cols-[repeat(3,200px)] min-[58.5rem]:grid-cols-[repeat(4,211px)]">
                {(cat.featured ? [featuredCert, ...cat.certs] : cat.certs).map((cert, i) => (
                  <CertCard key={cert.id} cert={cert} index={i + ci * 5} />
                ))}
              </div>
            </section>
          ))}

        </div>
      </div>
    </div>
  );
}
