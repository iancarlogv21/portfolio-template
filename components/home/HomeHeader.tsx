// components/home/HomeHeader.tsx
"use client";

import { useSyncExternalStore } from "react";
import { ArrowLeft, Moon, Sun, Volume2, VolumeX } from "lucide-react";
import { CommunityButton } from "@/components/CommunityChat";
import { site } from "@/data/site";
import { useMuted, useThemeSwitch } from "@/utils/useThemeSwitch";
import { onPlainClick } from "./parts";

type Props = {
  /** The open section page, or null on the home page. */
  page: string | null;
  onNavigate: (section: string) => void;
};

/**
 * The top bar of every page: name, role, chat, sound and light/dark. On a section page
 * the name (with a back arrow) returns home. Phones have the role under the name.
 */
export default function HomeHeader({ page, onNavigate }: Props) {
  const { transitionTheme } = useThemeSwitch();
  const { isMuted, handleToggleMute } = useMuted();
  // The saved choice is only known in the browser: wait for it, to match what the server sent
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const muted = mounted && isMuted;
  const soundLabel = muted ? "Turn sounds on" : "Turn sounds off";

  return (
    <header>
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a className="brand" href="/" onClick={onPlainClick(() => onNavigate("about"))}>
        {page && <ArrowLeft aria-label="Back to home," strokeWidth={1.8} />}
        <span>
          {site.name}
          <small className="phone-only">{site.role}</small>
        </span>
      </a>
      <p className="role wide-only">{site.role}</p>
      <div className="tools">
        <CommunityButton />
        <button type="button" onClick={handleToggleMute} data-sound-silent aria-label={soundLabel} title={soundLabel}>
          {muted ? <VolumeX aria-hidden="true" strokeWidth={1.6} /> : <Volume2 aria-hidden="true" strokeWidth={1.6} />}
        </button>
        {/* Which of the two shows follows the "dark" class, in home.css */}
        <button
          type="button"
          className="theme-btn"
          data-theme-opt
          aria-label="Switch light or dark"
          title="Switch light or dark"
          onClick={(e) => transitionTheme(document.documentElement.classList.contains("dark") ? "light" : "dark", e)}
        >
          <Moon aria-hidden="true" strokeWidth={1.6} />
          <Sun aria-hidden="true" strokeWidth={1.6} />
        </button>
      </div>
    </header>
  );
}
