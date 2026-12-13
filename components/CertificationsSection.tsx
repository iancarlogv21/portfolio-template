// components/CertificationsSection.tsx
"use client";

import React from "react";
import SectionLabel from "./SectionLabel";
import { CertCard, FeaturedCert } from "./CertCards";
import { highlightedCerts, totalCerts } from "@/data/certifications";

interface CertSectionProps {
  onOpenModal: () => void;
}

export default function CertificationsSection({ onOpenModal }: CertSectionProps) {
  return (
    <section id="certifications" className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <SectionLabel>certifications</SectionLabel>
        <button
          onClick={onOpenModal}
          className="text-[11px] sm:text-xs font-mono text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition uppercase tracking-wider cursor-pointer whitespace-nowrap"
        >
          all {totalCerts} →
        </button>
      </div>

      <FeaturedCert />

      <div className="grid grid-cols-[repeat(2,minmax(0,200px))] px-2 py-5 sm:grid-cols-[repeat(3,minmax(0,200px))]">
        {highlightedCerts.map((cert, i) => (
          <CertCard key={cert.id} cert={cert} index={i} />
        ))}
      </div>
    </section>
  );
}
