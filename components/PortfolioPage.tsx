/* eslint-disable @typescript-eslint/no-explicit-any */
// components/PortfolioPage.tsx
// The whole portfolio. The home page and the section pages (/projects, /stack, ...) all render it;
// a section page just starts with that section's panel open.
"use client";

import React, { useState, useEffect, useLayoutEffect, useRef } from "react";
import Sidebar from "@/components/Sidebar";
import { site, siteTitle } from "@/data/site";
import MenuToggleIcon from "@/components/MenuToggleIcon";
import MobileHeader from "@/components/MobileHeader";
import HeroAbout from "@/components/HeroAbout";
import { CommunityProvider } from "@/components/CommunityChat";
import ProjectsSection from "@/components/ProjectsSection";
import GithubSection from "@/components/GithubSection";

/* Full-Screen Modals with Dynamic Imports */
import ExperienceModal from "@/components/ExperienceModal";
import dynamic from "next/dynamic";

const CertificationsModal = dynamic(() => import("@/components/CertificationsModal"), { ssr: false });
const AllProjectsModal = dynamic(() => import("@/components/AllProjectsModal"), { ssr: false });
// Loaded only when needed, so the first visit downloads less JavaScript
const BlogsModal = dynamic(() => import("@/components/BlogsModal"), { ssr: false });
const RecommendationsModal = dynamic(() => import("@/components/RecommendationsModal"), { ssr: false });
const TechStackModal = dynamic(() => import("@/components/TechStackModal"), { ssr: false });
const AskAI = dynamic(() => import("@/components/AskAI"), { ssr: false });


import { playHover, playPress, playRelease, playSound, playToggle, preloadSounds, type ReleaseKind } from "@/utils/sound";
import MomentsSection from "@/components/MomentsSection";
import { FeaturedCert } from "@/components/CertCards";
import { totalCerts } from "@/data/certifications";
import { BlogTile, ExperienceTile, QuoteTile, ServicesTile, StackTile, Tile, TileAction } from "@/components/Bento";
import Spotlight from "@/components/Spotlight";
import { motion } from "framer-motion";
import { reveal } from "@/lib/reveal";
import { startScrollCalm } from "@/utils/scrollCalm";

/* Safe Component Casts to completely bypass external prop type restrictions */
const SafeProjectsSection = ProjectsSection as any;
const SafeGithubSection = GithubSection as any;
const SafeAllProjectsModal = AllProjectsModal as any;
const SafeCertificationsModal = CertificationsModal as any;
const SafeBlogsModal = BlogsModal as any;
const SafeExperienceModal = ExperienceModal as any;
const SafeRecommendationsModal = RecommendationsModal as any;
const SafeTechStackModal = TechStackModal as any;

/** The address each full-screen panel lives at, so it can be found in search and shared. */
export const SECTION_PATHS = {
  projects: "/projects",
  experience: "/experience",
  "tech-stack": "/stack",
  certifications: "/certifications",
  recommendations: "/recommendations",
  blogs: "/blog",
} as const;
export type PanelSection = keyof typeof SECTION_PATHS;

export default function PortfolioPage({ initialSection }: { initialSection?: PanelSection } = {}) {
  
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // The light/dark theme lives in the sidebar (Sidebar.tsx), the only place that shows it
  const [isCertModalOpen, setIsCertModalOpen] = useState(initialSection === "certifications");
  const [isAllProjectsOpen, setIsAllProjectsOpen] = useState(initialSection === "projects");
  const [projectModalTab, setProjectModalTab] = useState<string>("all");
  const [isTechModalOpen, setIsTechModalOpen] = useState(initialSection === "tech-stack");
  
  const [isBlogModalOpen, setIsBlogModalOpen] = useState(initialSection === "blogs");
  const [isExpModalOpen, setIsExpModalOpen] = useState(initialSection === "experience");
  const [isRecModalOpen, setIsRecModalOpen] = useState(initialSection === "recommendations");

  const isAnyModalOpen = 
  
    isAllProjectsOpen || 
    isTechModalOpen || 
    isCertModalOpen || 
    isBlogModalOpen || 
    isExpModalOpen || 
    isRecModalOpen;

  // Opened straight on a full page (/stack, /projects...), the home page isn't built until it is
  // first shown: building the whole home page hidden underneath doubled the start-up work and kept a
  // phone busy for a second or more before the page could be used. Once built, it stays.
  const [homeBuilt, setHomeBuilt] = useState(!initialSection);
  if (!homeBuilt && !isAnyModalOpen) setHomeBuilt(true);

  // The Certifications page scrolls the browser page itself (no scroll box of its own), so while
  // it is open the home page is taken out of the layout. Remember where the home page was
  // scrolled to, start Certifications at the top, and put the home page back where it was.
  const homeScroll = useRef(0);
  const anyOpen = useRef(isAnyModalOpen);
  useEffect(() => {
    const onScroll = () => {
      if (!anyOpen.current) homeScroll.current = window.scrollY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useLayoutEffect(() => {
    const wasOpen = anyOpen.current;
    anyOpen.current = isAnyModalOpen;
    if (isCertModalOpen) window.scrollTo(0, 0);
    else if (wasOpen && !isAnyModalOpen) window.scrollTo(0, homeScroll.current);
  }, [isAnyModalOpen, isCertModalOpen]);

  // Keep the address bar in step with the open panel (/projects, /stack, ...; "/" when none is open),
  // so a panel can be shared or bookmarked. Replaces the entry, so Back still leaves the site as before.
  const openPath = isAllProjectsOpen
    ? SECTION_PATHS.projects
    : isExpModalOpen
      ? SECTION_PATHS.experience
      : isTechModalOpen
        ? SECTION_PATHS["tech-stack"]
        : isCertModalOpen
          ? SECTION_PATHS.certifications
          : isRecModalOpen
            ? SECTION_PATHS.recommendations
            : isBlogModalOpen
              ? SECTION_PATHS.blogs
              : "/";
  useEffect(() => {
    if (window.location.pathname !== openPath) window.history.replaceState(null, "", openPath + window.location.hash);
  }, [openPath]);

  // Smooth scrolling: no hover effects mid-scroll
  useEffect(() => startScrollCalm(), []);

  // Lock the page behind a full page that scrolls in its own box. Not for Certifications: there
  // the browser page itself is what scrolls.
  const lockPage = isAnyModalOpen && !isCertModalOpen;
  useEffect(() => {
    if (lockPage) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [lockPage]);

  // Click sounds for interactive elements. Mouse: "press" on the way down and "release"
  // on the way up, like a real button. Touch/keyboard: both together on click, so
  // scrolling with a finger stays silent.
  useEffect(() => {
    preloadSounds();

    const CLICKABLE = 'button, a, [role="button"], .group, img, [class*="cursor-pointer"]';
    const isClickable = (target: EventTarget | null) => {
      const node = target as Node | null;
      const element = node?.nodeType === 3 ? node.parentElement : (node as Element | null);
      // The sound on/off button plays its own chime
      if (element?.closest?.("[data-sound-silent]")) return false;
      return Boolean(element?.closest?.(CLICKABLE));
    };

    // As in Cuelume: the light/dark buttons play "toggle" on click instead of
    // press/release; a close button's release is a "droplet", one that opens a panel a "bloom".
    const elementOf = (target: EventTarget | null) => {
      const node = target as Node | null;
      return node?.nodeType === 3 ? node.parentElement : (node as Element | null);
    };
    const isThemeOpt = (target: EventTarget | null) =>
      Boolean(elementOf(target)?.closest?.('[data-theme-opt], [role="switch"], [role="tab"]'));
    const releaseKind = (target: EventTarget | null): ReleaseKind => {
      const el = elementOf(target)?.closest?.('button, a, [role="button"]');
      const label = (el?.getAttribute("aria-label") ?? "").toLowerCase();
      if (label.startsWith("close") || label.startsWith("dismiss")) return "droplet";
      if (el?.getAttribute("aria-haspopup") === "dialog") return "bloom";
      return "release";
    };

    let lastMousePress = 0;
    let pressed: EventTarget | null = null;
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0 || !isClickable(e.target) || isThemeOpt(e.target)) return;
      lastMousePress = Date.now();
      pressed = e.target;
      playPress();
    };
    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !pressed) return;
      const kind = releaseKind(pressed);
      pressed = null;
      playRelease(kind);
    };
    // Looked up before the page reacts: what was tapped may have changed by the time the click gets here
    let tapped = false;
    const onClickStart = (e: MouseEvent) => {
      tapped = isClickable(e.target);
    };
    const onClick = (e: MouseEvent) => {
      if (isThemeOpt(e.target)) return playToggle();
      if (Date.now() - lastMousePress < 800) return; // already played on press
      if (tapped) playSound("click");
    };

    // Hover tick: once per button or link as the mouse enters it (never on phones)
    const HOVERABLE = 'button:not(:disabled), a[href], [role="button"], [role="tab"], summary';
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    // Only when the mouse itself moved: while scrolling, buttons slide under a still pointer and
    // would each fire a tick (noisy, and extra work on every frame of the scroll).
    let lastMove = 0;
    let lastScroll = 0;
    const onPointerMove = () => {
      lastMove = performance.now();
    };
    const onScroll = () => {
      lastScroll = performance.now();
    };
    const onPointerOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !finePointer.matches) return;
      const now = performance.now();
      if (now - lastScroll < 200 || now - lastMove > 150) return;
      const el = (e.target as Element | null)?.closest?.(HOVERABLE);
      if (!el || el.closest("[data-sound-silent]")) return;
      const from = e.relatedTarget as Node | null;
      if (from && el.contains(from)) return; // moving inside the same button
      playHover();
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("pointerup", onPointerUp);
    document.addEventListener("click", onClickStart, true);
    document.addEventListener("click", onClick);
    document.addEventListener("pointerover", onPointerOver);
    document.addEventListener("pointermove", onPointerMove, { passive: true });
    // capture: also hears scrolling inside panels (Stack, Projects…), not just the page
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("click", onClickStart, true);
      document.removeEventListener("click", onClick);
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("scroll", onScroll, { capture: true });
    };
  }, []);

  // Tab title follows the open panel, worded like each page's own title (Google can read titles set here)
  useEffect(() => {
    const SITE = site.name;
    let sectionTitle = siteTitle;

    if (isBlogModalOpen) sectionTitle = `Blog — ${SITE}`;
    else if (isAllProjectsOpen) sectionTitle = `Projects — ${SITE}`;
    else if (isExpModalOpen) sectionTitle = `Experience — ${SITE}`;
    else if (isTechModalOpen) sectionTitle = `Stack — ${SITE}`;
    else if (isCertModalOpen) sectionTitle = `Certifications — ${SITE}`;
    else if (isRecModalOpen) sectionTitle = `Recommendations — ${SITE}`;

    document.title = sectionTitle;
  }, [isBlogModalOpen, isAllProjectsOpen, isExpModalOpen, isTechModalOpen, isCertModalOpen, isRecModalOpen]);

  

  useEffect(() => {
    const handlePopState = () => {
      handleCloseAllModals();
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    if (isAnyModalOpen) {
      window.history.pushState({ modalOpen: true }, "");
    }
  }, [isAnyModalOpen]);

  

  

  function handleCloseAllModals() {
    setIsBlogModalOpen(false);
    setIsAllProjectsOpen(false);
    setIsExpModalOpen(false);
    setIsTechModalOpen(false);
    setIsCertModalOpen(false);
    setIsRecModalOpen(false);
  }

  function handleNavigate(sectionId: string) {
    setIsMobileMenuOpen(false);
    handleCloseAllModals();

    if (sectionId === "about") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (sectionId === "blogs") {
      setIsBlogModalOpen(true);
      return;
    }
    if (sectionId === "projects") {
      setProjectModalTab("all");
      setIsAllProjectsOpen(true);
      return;
    }
    if (sectionId === "experience") {
      setIsExpModalOpen(true);
      return;
    }
    if (sectionId === "tech-stack") {
      setIsTechModalOpen(true);
      return;
    }
    if (sectionId === "certifications") {
      setIsCertModalOpen(true);
      return;
    }
    if (sectionId === "recommendations") {
      setIsRecModalOpen(true);
      return;
    }
    if (sectionId === "github" || sectionId === "gallery") {
      // The home page may be built only now (first visit from a full page): try again next frame
      const go = (tries: number) => {
        const element = document.getElementById(sectionId);
        if (element) element.scrollIntoView({ behavior: "smooth" });
        else if (tries > 0) requestAnimationFrame(() => go(tries - 1));
      };
      go(10);
      return;
    }
  };

  return (
    <CommunityProvider>
    <div suppressHydrationWarning className="min-h-screen bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans flex flex-col md:flex-row relative w-full">
      
      {/* Mobile Liquid Glass Header Bar */}
      <MobileHeader 
        onOpenMobileMenu={() => setIsMobileMenuOpen(true)} 
        onNavigate={handleNavigate} 
      />

      {/* Sidebar: sticky column on desktop; on phones a full-screen menu that fades down,
          with a top bar matching the mobile header whose menu icon turns into an X */}
      <aside
        className={`fixed inset-0 z-100001 flex h-[100dvh] w-full flex-col md:sticky md:inset-auto md:top-0 md:h-screen md:w-64 md:border-r md:border-zinc-200 md:pointer-events-auto md:dark:border-zinc-800 ${
          isMobileMenuOpen ? "" : "pointer-events-none"
        }`}
      >
        <div
          className={`flex h-16 shrink-0 select-none items-center justify-between border-b border-zinc-200 bg-white px-4 md:hidden dark:border-zinc-800 dark:bg-zinc-950 ${
            isMobileMenuOpen ? "visible" : "invisible transition-[visibility] delay-300"
          }`}
        >
          <button type="button" onClick={() => handleNavigate("about")} className="cursor-pointer text-left">
            <span className="block max-w-[240px] truncate font-mono text-base font-bold leading-tight text-zinc-900 dark:text-zinc-100">{site.name}</span>
            <span className="block font-mono text-[11px] text-zinc-500 dark:text-zinc-400">{site.role}</span>
          </button>
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-label="Close Navigation Menu"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700 active:scale-95 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
          >
            <MenuToggleIcon open={isMobileMenuOpen} />
          </button>
        </div>
        <div
          className={`min-h-0 flex-1 bg-white transition-[opacity,transform,visibility] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:visible md:translate-y-0 md:opacity-100 md:transition-none dark:bg-zinc-950 ${
            isMobileMenuOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-3 opacity-0"
          }`}
        >
        <Sidebar 
          onNavigate={handleNavigate}
          menuOpen={isMobileMenuOpen}
          activeSection={
            isBlogModalOpen ? "blogs" :
            isAllProjectsOpen ? "projects" :
            isExpModalOpen ? "experience" :
            isTechModalOpen ? "tech-stack" :
            isCertModalOpen ? "certifications" :
            isRecModalOpen ? "recommendations" :
            // Scrolling the home page doesn't move the arrow: it only marks the page you opened
            "about"
          }
        />
        </div>
      </aside>

      {/* Monochrome background details (grid, dots, grain).
          bg-layer: its own GPU layer, painted once, so scrolling never repaints it (app/globals.css). */}
      {/* While the Projects page covers everything, the home page behind it isn't rendered at all
          (content-visibility: hidden keeps its scroll spot but skips its paint and animations) */}
      <div aria-hidden="true" className={`bg-layer pointer-events-none fixed inset-0 z-0 md:left-64 ${isAnyModalOpen && !isCertModalOpen ? "[content-visibility:hidden]" : ""}`}>
        <div className="bg-detail absolute inset-0" />
        <Spotlight />
        <div className="bg-grain absolute inset-0" />
        <div className="bg-glow absolute -top-56 left-1/2 h-[34rem] w-[64rem] -translate-x-1/2" />
      </div>

      {/* Main Content Area. Under a full-screen page the browser skips it entirely (no style, layout,
          paint or animations), so it can't slow the page on top. It keeps its last size, so the
          home page's scroll position is still there when the page on top closes. */}
      <div className={`home-content relative z-10 flex-1 flex justify-center overflow-x-clip w-full ${isCertModalOpen ? "hidden" : isAnyModalOpen ? "home-covered" : ""}`}>
        {homeBuilt && (
        <main className="w-full max-w-[1320px] space-y-10 px-4 py-8 md:space-y-12 md:px-8 md:py-12 xl:px-12">
          {/* Hero */}
          <div id="about" className="mx-auto max-w-5xl">
            <HeroAbout />
          </div>

          {/* Selected work */}
          <div id="projects">
            <SafeProjectsSection
              onOpenAllProjects={() => { handleCloseAllModals(); setProjectModalTab("all"); setIsAllProjectsOpen(true); }}
              onOpenModal={() => { handleCloseAllModals(); setProjectModalTab("all"); setIsAllProjectsOpen(true); }}
            />
          </div>

          {/* Everything else as one compact bento grid */}
          <div className="grid grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-6 lg:grid-cols-12">
            <ServicesTile
              className="md:col-span-6 lg:col-span-5"
              onOpenProjects={(category: string) => {
                handleCloseAllModals();
                setProjectModalTab(category);
                setIsAllProjectsOpen(true);
              }}
            />

            <Tile
              id="certifications"
              label="certifications"
              className="md:col-span-6 lg:col-span-7"
              action={<TileAction onClick={() => { handleCloseAllModals(); setIsCertModalOpen(true); }}>all {totalCerts} →</TileAction>}
            >
              {/* The card keeps its rectangle shape and sits in the middle of the tile */}
              <div className="flex h-full flex-col justify-center">
                <FeaturedCert home />
              </div>
            </Tile>


            <ExperienceTile className="md:col-span-3 lg:col-span-4" onOpen={() => { handleCloseAllModals(); setIsExpModalOpen(true); }} />
            <StackTile className="md:col-span-3 lg:col-span-4" onOpen={() => { handleCloseAllModals(); setIsTechModalOpen(true); }} />
            <QuoteTile className="md:col-span-6 lg:col-span-4" onOpen={() => { handleCloseAllModals(); setIsRecModalOpen(true); }} />


            <BlogTile className="md:col-span-6 lg:col-span-5" onOpen={() => { handleCloseAllModals(); setIsBlogModalOpen(true); }} />
            <motion.div {...reveal(0.08)} className="flex min-w-0 md:col-span-6 lg:col-span-7"><SafeGithubSection /></motion.div>

            <Tile id="gallery" label="moments" className="md:col-span-6 lg:col-span-12">
              <MomentsSection compact />
            </Tile>
          </div>
        </main>
        )}
      </div>

     
      

      <SafeAllProjectsModal 
        key={isAllProjectsOpen ? projectModalTab : "closed"}
        isOpen={isAllProjectsOpen} 
        onClose={handleCloseAllModals} 
        initialCategory={projectModalTab} 
        onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        onNavigate={handleNavigate}
      />

      <SafeTechStackModal 
        isOpen={isTechModalOpen} 
        onClose={handleCloseAllModals} 
        onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        onNavigate={handleNavigate}
      />

      <SafeCertificationsModal 
        isOpen={isCertModalOpen} 
        onClose={handleCloseAllModals} 
        onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        onNavigate={handleNavigate}
      />

      <SafeBlogsModal 
        isOpen={isBlogModalOpen} 
        onClose={handleCloseAllModals} 
        onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        onNavigate={handleNavigate}
      />

      <SafeExperienceModal 
        isOpen={isExpModalOpen} 
        onClose={handleCloseAllModals} 
        onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        onNavigate={handleNavigate}
      />

      <SafeRecommendationsModal 
        isOpen={isRecModalOpen} 
        onClose={handleCloseAllModals} 
        onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        onNavigate={handleNavigate}
      />

      {/* Floating "Ask AI" assistant: shown once it is set up (NEXT_PUBLIC_ASK_AI=on and GEMINI_API_KEY, see README) */}
      {process.env.NEXT_PUBLIC_ASK_AI === "on" && <AskAI />}

    </div>
    </CommunityProvider>
  );
}