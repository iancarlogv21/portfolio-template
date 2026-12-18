"use client";

import { startTransition, useEffect, useMemo, useState, type CSSProperties } from "react";
import type { Achievement } from "@/app/api/github/achievements/route";
import { site } from "@/data/site";

type Day = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };

const USER = site.githubUsername;
export const GITHUB_URL = `https://github.com/${USER}`;
const EMPTY_WEEKS = 53;

function sampleYear(): Day[] {
  const today = new Date();
  return Array.from({ length: 365 }, (_, i) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 364 + i);
    const busy = 0.45 + 0.35 * Math.sin(i / 19) + (date.getDay() % 6 === 0 ? -0.35 : 0);
    const roll = ((i * 2654435761) % 1000) / 1000;
    const level = (roll > busy ? 0 : roll > busy * 0.55 ? 1 : roll > busy * 0.25 ? 2 : roll > busy * 0.1 ? 3 : 4) as Day["level"];
    return { date: date.toISOString().slice(0, 10), count: level * 2, level };
  });
}

export default function GithubYear() {
  const [days, setDays] = useState<Day[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [badges, setBadges] = useState<Achievement[]>([]);

  useEffect(() => {
    if (!USER) return startTransition(() => setDays(sampleYear()));
    const ctrl = new AbortController();
    const { signal } = ctrl;
    fetch(`https://github-contributions-api.jogruber.de/v4/${USER}?y=last`, { signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((j: { contributions: Day[] }) => startTransition(() => setDays(j.contributions)))
      .catch((e) => e?.name !== "AbortError" && setFailed(true));
    fetch("/api/github/achievements", { signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { achievements?: Achievement[] } | null) => j?.achievements && startTransition(() => setBadges(j.achievements!)))
      .catch(() => {});
    return () => ctrl.abort();
  }, []);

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
          {!USER
            ? "A sample year: add your GitHub username in data/site.ts"
            : failed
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
