import type { MouseEvent } from "react";
import { site } from "@/data/site";

const ADDRESS = site.email;
const APP_WAIT = 2000; // ms for an email app to take over the screen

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
