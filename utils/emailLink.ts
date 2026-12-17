// utils/emailLink.ts
import type { MouseEvent } from "react";
import { site } from "@/data/site";

const ADDRESS = site.email;
const APP_WAIT = 2000; // ms for an email app to take over the screen

/**
 * Props for a link that starts an email to you (the address in data/site.ts), with "To" filled in, on any device.
 * Computers: Gmail in a new tab, which needs no app. Phones and tablets: their email app; if none
 * opens (not set up, or a browser inside another app), the page goes to Gmail instead.
 * The address shows when pointing at the link, and a right click or long press can copy it.
 */
export function emailLink(subject?: string) {
  const about = subject ? encodeURIComponent(subject) : "";
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${ADDRESS}${about && `&su=${about}`}`;
  return {
    href: `mailto:${ADDRESS}${about && `?subject=${about}`}`,
    title: ADDRESS,
    onClick: (e: MouseEvent) => {
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        e.preventDefault();
        window.open(gmail, "_blank", "noopener,noreferrer");
        return;
      }
      // An email app opening hides this page (or takes its focus): then there is nothing left to do
      const stop = () => {
        window.clearTimeout(timer);
        document.removeEventListener("visibilitychange", stop);
        window.removeEventListener("pagehide", stop);
        window.removeEventListener("blur", stop);
      };
      const timer = window.setTimeout(() => {
        stop();
        window.location.href = gmail;
      }, APP_WAIT);
      document.addEventListener("visibilitychange", stop);
      window.addEventListener("pagehide", stop);
      window.addEventListener("blur", stop);
    },
  };
}
