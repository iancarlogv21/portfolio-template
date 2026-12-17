/* eslint-disable @typescript-eslint/no-explicit-any */
// components/PortfolioPage.tsx
// The whole portfolio. The home page and the section pages (/projects, /stack, ...) all render it;
// a section page just starts with that section's panel open.
"use client";

import React, { useState, useEffect, useLayoutEffect, useRef } from "react";
import { CommunityProvider } from "@/components/CommunityChat";
import HomeHeader from "@/components/home/HomeHeader";
import HomePage from "@/components/home/HomePage";
import { homeFont } from "@/components/home/font";
import { site, siteTitle } from "@/data/site";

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
import { startScrollCalm } from "@/utils/scrollCalm";
import { turnPage, useStable } from "@/utils/turnPage";

/* Safe Component Casts to completely bypass external prop type restrictions */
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
  
  // The light/dark theme lives in the top bar (utils/useThemeSwitch.ts), the only place that shows it
  const [isCertModalOpen, setIsCertModalOpen] = useState(initialSection === "certifications");
  const [isAllProjectsOpen, setIsAllProjectsOpen] = useState(initialSection === "projects");
  const [projectModalTab, setProjectModalTab] = useState<string>("all");
  // "Details" on the home page opens the Projects page on that project
  const [projectId, setProjectId] = useState<string | null>(null);
  // ...and a blog post on the home page opens the Blog page on that post
  const [postSlug, setPostSlug] = useState<string | null>(null);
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
  const openPage: PanelSection | null = isAllProjectsOpen
    ? "projects"
    : isExpModalOpen
      ? "experience"
      : isTechModalOpen
        ? "tech-stack"
        : isCertModalOpen
          ? "certifications"
          : isRecModalOpen
            ? "recommendations"
            : isBlogModalOpen
              ? "blogs"
              : null;
  const openPath = openPage ? SECTION_PATHS[openPage] : "/";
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
      // The top bar leaves the space of the scrollbar that goes away, so it doesn't jump sideways
      const bar = window.innerWidth - document.documentElement.clientWidth;
      document.documentElement.style.setProperty("--scrollbar", `${bar}px`);
      document.body.style.overflow = "hidden";
    } else {
      document.documentElement.style.removeProperty("--scrollbar");
      document.body.style.overflow = "unset";
    }
    return () => {
      document.documentElement.style.removeProperty("--scrollbar");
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

    // The light/dark buttons play "toggle" on click instead of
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
    // Looked up before the page reacts: a tapped project card moves to the front first, and by the
    // time the click gets here it no longer counts as a button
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
    let sectionTitle: string = siteTitle;

    if (isBlogModalOpen) sectionTitle = `Blog — ${SITE}`;
    else if (isAllProjectsOpen) sectionTitle = `Projects — ${SITE}`;
    else if (isExpModalOpen) sectionTitle = `Experience — ${SITE}`;
    else if (isTechModalOpen) sectionTitle = `Stack — ${SITE}`;
    else if (isCertModalOpen) sectionTitle = `Certifications — ${SITE}`;
    else if (isRecModalOpen) sectionTitle = `Recommendations — ${SITE}`;

    // On a quick first click, Next.js can still put the address's own title back after this: set it again
    const setTitle = () => {
      if (document.title !== sectionTitle) document.title = sectionTitle;
    };
    setTitle();
    const watcher = new MutationObserver(setTitle);
    watcher.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => watcher.disconnect();
  }, [isBlogModalOpen, isAllProjectsOpen, isExpModalOpen, isTechModalOpen, isCertModalOpen, isRecModalOpen]);

  

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      // Some phones already slide the page on their own Back gesture: no second effect on top
      const slid = (event as PopStateEvent & { hasUAVisualTransition?: boolean }).hasUAVisualTransition;
      if (slid) handleCloseAllModals();
      else turnPage(handleCloseAllModals);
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
    handleCloseAllModals();

    if (sectionId === "about") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (sectionId === "blogs") {
      setPostSlug(null);
      setIsBlogModalOpen(true);
      return;
    }
    if (sectionId === "projects") {
      setProjectModalTab("all");
      setProjectId(null);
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

  const openProject = (id: string) => {
    setProjectModalTab("all");
    setProjectId(id);
    setIsAllProjectsOpen(true);
  };
  const openPost = (slug: string) => {
    setPostSlug(slug);
    setIsBlogModalOpen(true);
  };

  // Every change of page goes through the same soft cross-fade (utils/turnPage.ts)
  const navigate = useStable((section: string) => {
    if (section === "about" && !isAnyModalOpen) handleNavigate(section); // already home: just scroll up
    else turnPage(() => handleNavigate(section));
  });
  const showProject = useStable((id: string) => turnPage(() => openProject(id)));
  const showPost = useStable((slug: string) => turnPage(() => openPost(slug)));

  return (
    <CommunityProvider>
    <div suppressHydrationWarning className="min-h-[calc(100vh/var(--zoom))] bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans flex flex-col relative w-full">
      
      {/* One top bar for every page, so light/dark, sound and the chat stay put between them */}
      <div className={`top-bar hm ${homeFont.variable} sticky top-0 z-[99998]`}>
        <HomeHeader page={openPage} onNavigate={navigate} />
      </div>

      {/* Main Content Area. Under a full-screen page the browser skips it entirely (no style, layout,
          paint or animations), so it can't slow the page on top. It keeps its last size, so the
          home page's scroll position is still there when the page on top closes. */}
      <div className={`home-content hm ${homeFont.variable} relative z-10 min-h-[calc(100vh/var(--zoom))] w-full min-w-0 flex-1 overflow-x-clip ${isCertModalOpen ? "hidden" : isAnyModalOpen ? "home-covered" : ""}`}>
        {homeBuilt && <HomePage onNavigate={navigate} onOpenProject={showProject} onOpenPost={showPost} />}
      </div>

      <SafeAllProjectsModal 
        key={isAllProjectsOpen ? `${projectModalTab}:${projectId ?? ""}` : "closed"}
        isOpen={isAllProjectsOpen} 
        onClose={handleCloseAllModals} 
        initialCategory={projectModalTab} 
        initialProjectId={projectId}
      />

      <SafeTechStackModal 
        isOpen={isTechModalOpen} 
        onClose={handleCloseAllModals} 
      />

      <SafeCertificationsModal 
        isOpen={isCertModalOpen} 
        onClose={handleCloseAllModals} 
      />

      <SafeBlogsModal 
        key={isBlogModalOpen ? `post:${postSlug ?? ""}` : "blog-closed"}
        initialSlug={postSlug}
        isOpen={isBlogModalOpen} 
        onClose={handleCloseAllModals} 
      />

      <SafeExperienceModal 
        isOpen={isExpModalOpen} 
        onClose={handleCloseAllModals} 
      />

      <SafeRecommendationsModal 
        isOpen={isRecModalOpen} 
        onClose={handleCloseAllModals} 
      />

      {/* Floating "Ask AI" assistant: shown once it is set up (NEXT_PUBLIC_ASK_AI=on and GEMINI_API_KEY, see README) */}
      {process.env.NEXT_PUBLIC_ASK_AI === "on" && <AskAI />}

    </div>
    </CommunityProvider>
  );
}