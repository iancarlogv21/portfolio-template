// components/PresenceMap.tsx
// "Where everyone is": a live dot map of the Philippines beside the community chat.
// Solid pulsing dots = people online now, rings = people who chatted in the last 24 hours,
// visitors from other countries are listed under the map. City-level only, from IP.
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Globe2 } from "lucide-react";
import { PH_DOTS_PATH, PH_MAP, inPHBox, projectPH } from "@/data/ph-dots";
import type { ChatMessage } from "@/lib/community";
import type { Place } from "./CommunityChat";

type PersonAt = { seed: string; place: Place | null };

type Spot = {
  key: string;
  name: string;
  x: number | null;
  y: number | null;
  online: number;
  recent: number;
  mine: boolean;
};

type Abroad = { code: string; name: string; online: number; recent: number };

const DAY_MS = 24 * 60 * 60 * 1000;
const CACHE_KEY = "community-city-coords-v1";

/* ---------- city name → coordinates (cached in the browser, fetched one at a time) ---------- */

function readCache(): Record<string, [number, number]> {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) ?? "{}");
  } catch {
    return {};
  }
}

function useCityCoords(names: string[]) {
  const [coords, setCoords] = useState<Record<string, [number, number]>>({});
  const tried = useRef(new Set<string>());

  useEffect(() => {
    const id = requestAnimationFrame(() => setCoords(readCache()));
    return () => cancelAnimationFrame(id);
  }, []);

  const wanted = names.join("|");
  useEffect(() => {
    const todo = wanted
      .split("|")
      .filter((n) => n && !coords[n.toLowerCase()] && !tried.current.has(n.toLowerCase()));
    if (todo.length === 0) return;
    let alive = true;
    (async () => {
      for (const name of todo) {
        if (!alive) return;
        tried.current.add(name.toLowerCase());
        try {
          const r = await fetch(`/api/community/where?q=${encodeURIComponent(name)}`);
          const j = (await r.json()) as { lat: number | null; lng: number | null };
          if (alive && j.lat != null && j.lng != null && inPHBox(j.lat, j.lng)) {
            const point: [number, number] = [j.lat, j.lng];
            setCoords((prev) => {
              const next = { ...prev, [name.toLowerCase()]: point };
              try {
                localStorage.setItem(CACHE_KEY, JSON.stringify(next));
              } catch {}
              return next;
            });
          }
        } catch {}
        // OpenStreetMap allows about one lookup per second
        await new Promise((res) => setTimeout(res, 1100));
      }
    })();
    return () => {
      alive = false;
    };
  }, [wanted, coords]);

  return coords;
}

/* ---------- gather places from presence + recent messages ---------- */

const regionName = (() => {
  try {
    const d = new Intl.DisplayNames(["en"], { type: "region" });
    return (code: string) => d.of(code) ?? code;
  } catch {
    return (code: string) => code;
  }
})();

/** Current time, refreshed every minute (kept out of render so React stays pure). */
function useNow() {
  const [now, setNow] = useState(0);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = requestAnimationFrame(tick);
    const id = setInterval(tick, 60_000);
    return () => {
      cancelAnimationFrame(first);
      clearInterval(id);
    };
  }, []);
  return now;
}

function usePlaces(people: PersonAt[], messages: ChatMessage[], me: Place | null, mySeed: string) {
  const now = useNow();
  const base = useMemo(() => {
    const recentMsgs = now ? messages.filter((m) => now - new Date(m.created_at).getTime() < DAY_MS) : [];
    const spots = new Map<string, Spot & { lat: number | null; lng: number | null; seen: Set<string> }>();
    const abroad = new Map<string, Abroad & { seen: Set<string> }>();
    const onlineSeeds = new Set(people.map((p) => p.seed));

    const spot = (city: string) => {
      const key = city.toLowerCase();
      let s = spots.get(key);
      if (!s) {
        s = { key, name: city, x: null, y: null, lat: null, lng: null, online: 0, recent: 0, mine: false, seen: new Set() };
        spots.set(key, s);
      }
      return s;
    };
    const country = (code: string) => {
      let a = abroad.get(code);
      if (!a) {
        a = { code, name: regionName(code), online: 0, recent: 0, seen: new Set() };
        abroad.set(code, a);
      }
      return a;
    };

    // Someone online without a place (older page still open) → use their latest message's place
    const lastSaid = new Map<string, Place>();
    for (const m of messages) lastSaid.set(m.avatar_seed, { city: m.city, country: m.country, lat: null, lng: null });

    const everyone = [...people];
    if (me && !people.some((p) => p.seed === mySeed)) everyone.push({ seed: mySeed, place: me });

    for (const p of everyone) {
      const pl = p.place?.country ? p.place : p.seed === mySeed ? me : lastSaid.get(p.seed) ?? null;
      if (!pl?.country) continue;
      if (pl.country === "PH" && pl.city) {
        const s = spot(pl.city);
        s.online += 1;
        if (p.seed === mySeed) s.mine = true;
        if (s.lat == null && pl.lat != null && pl.lng != null && inPHBox(pl.lat, pl.lng)) {
          s.lat = pl.lat;
          s.lng = pl.lng;
        }
      } else if (pl.country !== "PH") {
        country(pl.country).online += 1;
      }
    }

    // Recent chatters (people, not messages), skipping anyone already counted as online
    for (const m of recentMsgs) {
      if (!m.country || onlineSeeds.has(m.avatar_seed)) continue;
      if (m.country === "PH" && m.city) {
        const s = spot(m.city);
        if (!s.seen.has(m.avatar_seed)) {
          s.seen.add(m.avatar_seed);
          s.recent += 1;
        }
      } else if (m.country !== "PH") {
        const a = country(m.country);
        if (!a.seen.has(m.avatar_seed)) {
          a.seen.add(m.avatar_seed);
          a.recent += 1;
        }
      }
    }
    return { spots: [...spots.values()], abroad: [...abroad.values()] };
  }, [people, messages, me, mySeed, now]);

  const missing = base.spots.filter((s) => s.lat == null).map((s) => s.name);
  const coords = useCityCoords(missing);

  const spots: Spot[] = base.spots
    .map((s) => {
      const c = s.lat != null && s.lng != null ? [s.lat, s.lng] : coords[s.key];
      const p = c ? projectPH(c[0], c[1]) : null;
      return { key: s.key, name: s.name, online: s.online, recent: s.recent, mine: s.mine, x: p?.x ?? null, y: p?.y ?? null };
    })
    .sort((a, b) => b.online - a.online || b.recent - a.recent || a.name.localeCompare(b.name));

  const abroad: Abroad[] = base.abroad
    .map(({ code, name, online, recent }) => ({ code, name, online, recent }))
    .sort((a, b) => b.online - a.online || b.recent - a.recent);

  return { spots, abroad };
}

const describe = (s: { online: number; recent: number }) =>
  [s.online ? `${s.online} online` : null, s.recent ? `${s.recent} chatted today` : null].filter(Boolean).join(" · ");

/* ---------- the big map (desktop, beside the chat) ---------- */

export function PresenceMap({
  people,
  messages,
  me,
  mySeed,
}: {
  people: PersonAt[];
  messages: ChatMessage[];
  me: Place | null;
  mySeed: string;
}) {
  const { spots, abroad } = usePlaces(people, messages, me, mySeed);
  const [hover, setHover] = useState<string | null>(null);
  const placed = spots.filter((s) => s.x != null && s.y != null);
  const mine = placed.find((s) => s.mine);
  const online = Math.max(people.length, 1);
  const hovered = placed.find((s) => s.key === hover);

  return (
    <div className="flex flex-col items-center gap-8 xl:flex-row xl:items-center xl:gap-12">
      {/* Map */}
      <div
        className="relative h-[min(52vh,440px)] xl:h-[min(70vh,620px)]"
        style={{ aspectRatio: `${PH_MAP.width} / ${PH_MAP.height}` }}
      >
        <svg
          viewBox={`0 0 ${PH_MAP.width} ${PH_MAP.height}`}
          className="absolute inset-0 h-full w-full overflow-visible"
          aria-hidden="true"
        >
          <path d={PH_DOTS_PATH} className="pmap-reveal fill-zinc-300 dark:fill-zinc-700" />

          {/* Faint lines from everyone else to you */}
          {mine &&
            placed
              .filter((s) => s !== mine && s.online > 0)
              .map((s) => {
                const mx = (s.x! + mine.x!) / 2;
                const my = (s.y! + mine.y!) / 2 - Math.max(24, Math.hypot(s.x! - mine.x!, s.y! - mine.y!) * 0.3);
                return (
                  <path
                    key={`arc-${s.key}`}
                    d={`M${s.x},${s.y} Q${mx},${my} ${mine.x},${mine.y}`}
                    fill="none"
                    strokeWidth={0.9}
                    strokeDasharray="2 4"
                    strokeLinecap="round"
                    className="pmap-flow stroke-zinc-400 dark:stroke-zinc-500"
                  />
                );
              })}

          {/* Chatted today: hollow rings */}
          {placed
            .filter((s) => s.online === 0)
            .map((s) => (
              <circle
                key={`r-${s.key}`}
                cx={s.x!}
                cy={s.y!}
                r={hover === s.key ? 5 : 3.6}
                strokeWidth={1.3}
                className="pmap-pop fill-white stroke-zinc-500 transition-all dark:fill-zinc-950 dark:stroke-zinc-400"
              />
            ))}

          {/* Online now: solid dot with two soft pulses */}
          {placed
            .filter((s) => s.online > 0)
            .map((s) => (
              <g key={`o-${s.key}`} className="pmap-pop">
                <circle cx={s.x!} cy={s.y!} r={4} className="pmap-pulse fill-zinc-900/25 dark:fill-zinc-100/25" />
                <circle cx={s.x!} cy={s.y!} r={4} className="pmap-pulse pmap-pulse-late fill-zinc-900/20 dark:fill-zinc-100/20" />
                <circle
                  cx={s.x!}
                  cy={s.y!}
                  r={hover === s.key ? 5.6 : 4.4}
                  className="fill-zinc-900 stroke-white transition-all dark:fill-zinc-100 dark:stroke-zinc-950"
                  strokeWidth={1.5}
                />
              </g>
            ))}
        </svg>

        {/* Hover targets + labels (HTML, so text stays crisp at any size) */}
        {placed.map((s) => (
          <button
            key={`t-${s.key}`}
            type="button"
            aria-label={`${s.name}: ${describe(s)}`}
            onMouseEnter={() => setHover(s.key)}
            onMouseLeave={() => setHover((h) => (h === s.key ? null : h))}
            onFocus={() => setHover(s.key)}
            onBlur={() => setHover(null)}
            className="absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 cursor-default rounded-full outline-none"
            style={{ left: `${(s.x! / PH_MAP.width) * 100}%`, top: `${(s.y! / PH_MAP.height) * 100}%` }}
          />
        ))}

        {mine && hover !== mine.key && (
          <motion.span
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.1, duration: 0.4 }}
            className="pointer-events-none absolute -translate-y-1/2 whitespace-nowrap rounded-full bg-zinc-900 px-2 py-0.5 font-mono text-[10px] text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-900"
            style={{ left: `calc(${(mine.x! / PH_MAP.width) * 100}% + 12px)`, top: `${(mine.y! / PH_MAP.height) * 100}%` }}
          >
            you
          </motion.span>
        )}

        <AnimatePresence>
          {hovered && (
            <motion.div
              key={hovered.key}
              initial={{ opacity: 0, y: 4, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.96 }}
              transition={{ duration: 0.16 }}
              className="pointer-events-none absolute z-10 -translate-x-1/2 whitespace-nowrap rounded-xl border border-zinc-200 bg-white/95 px-3 py-2 shadow-lg dark:border-zinc-800 dark:bg-zinc-900/95"
              style={{
                left: `${(hovered.x! / PH_MAP.width) * 100}%`,
                top: `calc(${(hovered.y! / PH_MAP.height) * 100}% - 58px)`,
              }}
            >
              <p className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">
                {hovered.name}
                {hovered.mine && <span className="ml-1.5 font-mono text-[10px] font-normal text-zinc-500 dark:text-zinc-400">you&apos;re here</span>}
              </p>
              <p className="font-mono text-[10px] text-zinc-500">{describe(hovered)}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Side notes */}
      <div className="w-[min(100%,260px)] space-y-5">
        <div>
          <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-zinc-500 opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-zinc-900 dark:bg-zinc-100" />
            </span>
            live
          </p>
          <h3 className="mt-2 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">Where everyone is</h3>
          <p className="mt-1 text-[13px] leading-relaxed text-zinc-500">
            {online <= 1 ? "Just you right now. Say hi, someone might drop by." : `${online} people here right now.`}
          </p>
        </div>

        {spots.length > 0 && (
          <ul className="space-y-1.5">
            {spots.slice(0, 5).map((s) => (
              <li
                key={s.key}
                onMouseEnter={() => setHover(s.key)}
                onMouseLeave={() => setHover(null)}
                className={`flex items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors ${
                  hover === s.key ? "bg-zinc-100 dark:bg-zinc-900" : ""
                }`}
              >
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    s.online ? "bg-zinc-900 dark:bg-zinc-100" : "border-[1.5px] border-zinc-500 dark:border-zinc-400"
                  }`}
                />
                <span className="min-w-0 flex-1 truncate text-[13px] text-zinc-800 dark:text-zinc-200">
                  {s.name}
                  {s.mine && <span className="ml-1.5 font-mono text-[10px] text-zinc-500 dark:text-zinc-400">you</span>}
                </span>
                <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">{s.online || s.recent}</span>
              </li>
            ))}
          </ul>
        )}

        {abroad.length > 0 && (
          <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <p className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
              <Globe2 className="h-3 w-3" /> From abroad
            </p>
            <div className="flex flex-wrap gap-1.5">
              {abroad.map((a) => (
                <span
                  key={a.code}
                  title={`${a.name}: ${describe(a)}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-[12px] text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      a.online ? "bg-zinc-900 dark:bg-zinc-100" : "border border-zinc-500 dark:border-zinc-400"
                    }`}
                  />
                  {a.name}
                  <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">{a.online || a.recent}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center gap-4 font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-zinc-900 dark:bg-zinc-100" /> online now
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full border-[1.5px] border-zinc-500 dark:border-zinc-400" /> chatted today
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---------- compact row (phones and tablets, inside the chat) ---------- */

export function PresenceChips({
  people,
  messages,
  me,
  mySeed,
}: {
  people: PersonAt[];
  messages: ChatMessage[];
  me: Place | null;
  mySeed: string;
}) {
  const { spots, abroad } = usePlaces(people, messages, me, mySeed);
  if (spots.length === 0 && abroad.length === 0) return null;

  const chip = "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px]";
  return (
    <div className="flex gap-1.5 overflow-x-auto px-5 pb-3 [mask-image:linear-gradient(to_right,black_85%,transparent)] [scrollbar-width:none]">
      {spots.map((s) => (
        <span
          key={s.key}
          title={describe(s)}
          className={`${chip} border-zinc-200 text-zinc-700 dark:border-zinc-800 dark:text-zinc-300`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              s.online ? "bg-zinc-900 dark:bg-zinc-100" : "border border-zinc-500 dark:border-zinc-400"
            }`}
          />
          {s.name}
          {s.mine && <span className="font-mono text-[9px] text-zinc-500 dark:text-zinc-400">you</span>}
          {!s.mine && <span className="font-mono text-[9px] text-zinc-500 dark:text-zinc-400">{s.online || s.recent}</span>}
        </span>
      ))}
      {abroad.map((a) => (
        <span key={a.code} title={`${a.name}: ${describe(a)}`} className={`${chip} border-dashed border-zinc-300 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400`}>
          <Globe2 className="h-3 w-3" />
          {a.name}
          <span className="font-mono text-[9px] text-zinc-500 dark:text-zinc-400">{a.online || a.recent}</span>
        </span>
      ))}
    </div>
  );
}
