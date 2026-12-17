// components/home/GithubYear.tsx
"use client";

import { startTransition, useEffect, useMemo, useState, type CSSProperties } from "react";
import type { Achievement } from "@/app/api/github/achievements/route";
import { site } from "@/data/site";

type Day = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };

const USER = site.githubUsername;
export const GITHUB_URL = `https://github.com/${USER}`;
const EMPTY_WEEKS = 53;

/** A year on GitHub: one dot per day (the more done, the bigger), the total and the badges. */
export default function GithubYear() {
  const [days, setDays] = useState<Day[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [badges, setBadges] = useState<Achievement[]>([]);

  useEffect(() => {
    const ctrl = new AbortController();
    const { signal } = ctrl;
    // Transitions: React builds the ~370 dots in small pieces between frames, so a phone never freezes
    fetch(`https://github-contributions-api.jogruber.de/v4/${USER}?y=last`, { signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((j: { contributions: Day[] }) => startTransition(() => setDays(j.contributions)))
      .catch((e) => e?.name !== "AbortError" && setFailed(true));
    // Badges come from the public profile, through our own route
    fetch("/api/github/achievements", { signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { achievements?: Achievement[] } | null) => j?.achievements && startTransition(() => setBadges(j.achievements!)))
      .catch(() => {});
    return () => ctrl.abort();
  }, []);

  // Weeks are columns that start on Sunday; the first one may begin with empty spots
  const dots = useMemo(() => {
    const blanks = days?.length ? new Date(days[0].date + "T00:00:00").getDay() : 0;
    return [
      ...Array.from({ length: blanks }, (_, i) => <i key={`b${i}`} style={{ visibility: "hidden" }} />),
      ...(days ?? Array<null>(EMPTY_WEEKS * 7).fill(null)).map((d, i) => (
        <i key={i} className={d?.level ? `lv${d.level}` : undefined} />
      )),
    ];
  }, [days]);
  const total = days?.reduce((sum, d) => sum + d.count, 0);

  return (
    <div className="gh">
      <div className="gh-cells" style={{ "--w": Math.ceil(dots.length / 7) } as CSSProperties} aria-hidden="true">
        {dots}
      </div>
      <div className="gh-foot">
        <p>
          {failed
            ? "GitHub can't be reached right now"
            : total === undefined
              ? "\u00a0"
              : `${total.toLocaleString("en-US")} contributions in the last year`}
        </p>
        {badges.length > 0 && (
          <div className="gh-badges" role="group" aria-label={`${badges.length} GitHub achievements`}>
            {badges.map((b) => (
              <a
                key={b.slug}
                href={`${GITHUB_URL}?achievement=${b.slug}&tab=achievements`}
                target="_blank"
                rel="noopener noreferrer"
                title={b.name}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={b.image} alt="" loading="lazy" />
                <span>{b.name}</span>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
