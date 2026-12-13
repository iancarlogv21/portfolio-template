// components/MobileHeader.tsx
"use client";

import React from "react";
import MenuToggleIcon from "./MenuToggleIcon";
import { playSound } from "@/utils/sound";
import { site } from "@/data/site";
interface MobileHeaderProps {
  onOpenMobileMenu: () => void;
  onNavigate: (sectionId: string) => void;
}

export default function MobileHeader({ 
  onOpenMobileMenu, 
  onNavigate 
}: MobileHeaderProps) {
  return (
    <header className="md:hidden sticky top-0 z-50 w-full h-16 bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 px-4 flex items-center justify-between select-none shrink-0">
      {/* Brand / Name */}
      <button 
        onClick={() => {
          playSound('click');
          onNavigate("about");
        }}
        className="text-left cursor-pointer"
      >
        <h1 className="font-mono font-bold text-base leading-tight text-zinc-900 dark:text-zinc-100 truncate max-w-[240px]">
          {site.name}
        </h1>
        <p className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">{site.role}</p>
      </button>

      {/* Menu Trigger */}
      <button
        onClick={() => {
          playSound('click');
          onOpenMobileMenu();
        }}
        className="w-9 h-9 flex items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 active:scale-95 cursor-pointer"
        aria-label="Open Navigation Menu"
      >
        <MenuToggleIcon open={false} />
      </button>
    </header>
  );
}