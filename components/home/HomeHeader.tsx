"use client";

import { useSyncExternalStore } from "react";
import { ArrowLeft, Moon, Sun, Volume2, VolumeX } from "lucide-react";
import { CommunityButton } from "@/components/CommunityChat";
import { site } from "@/data/site";
import { useMuted, useThemeSwitch } from "@/utils/useThemeSwitch";
import { onPlainClick } from "./parts";

type Props = {
  page: string | null;
  onNavigate: (section: string) => void;
};

export default function HomeHeader({ page, onNavigate }: Props) {
  const { transitionTheme } = useThemeSwitch();
  const { isMuted, handleToggleMute } = useMuted();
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
          <small>{site.role}</small>
        </span>
      </a>
      <div className="tools">
        <CommunityButton />
        <button type="button" onClick={handleToggleMute} data-sound-silent aria-label={soundLabel} title={soundLabel}>
          {muted ? <VolumeX aria-hidden="true" strokeWidth={1.6} /> : <Volume2 aria-hidden="true" strokeWidth={1.6} />}
        </button>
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
