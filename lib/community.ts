// lib/community.ts
// Shared helpers for the sidebar community chat (browser side).

import { site } from "@/data/site";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type ChatMessage = {
  id: number;
  created_at: string;
  nickname: string;
  avatar_seed: string;
  body: string;
  city: string | null;
  country: string | null;
  device: "mobile" | "desktop" | null;
};

export type Profile = { nickname: string; seed: string };

// The site owner chats under their own name and photo (from data/site.ts). The server only accepts this identity from
// the owner's browser (see lib/chat-owner.ts); the hint cookie just switches the page's UI.
export const OWNER_SEED = "owner";
export const OWNER_NAME = site.firstName;
export const OWNER_PHOTO = site.photo;
export const isOwnerSeed = (seed: string) => seed === OWNER_SEED;
/** Someone using the owner's avatar or name where the server can't check it. */
export const claimsOwner = (seed: string, nickname?: string) =>
  isOwnerSeed(seed) || nickname?.trim().toLowerCase() === OWNER_NAME.toLowerCase();
export function isOwnerBrowser() {
  try {
    return document.cookie.split(";").some((c) => c.trim() === "chat_owner_on=1");
  } catch {
    return false;
  }
}

export const NICK_MIN = 2;
export const NICK_MAX = 20;
export const BODY_MAX = 280;

/* ---------- Supabase (public, read + realtime only) ---------- */

let browserClient: SupabaseClient | null | undefined;

/** Returns null when the chat isn't configured, so the widget can hide itself. */
export function getSupabase() {
  if (browserClient !== undefined) return browserClient;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  browserClient = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
  return browserClient;
}

/* ---------- Avatars ---------- */
// Original black-and-white people: men and women with different hair, glasses,
// beards, earrings and shirts. A seed always gives the same person.

function hash(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

const INK = "#18181b";

// Hair drawn behind the head (long styles), then in front of it
const HAIRS: { male: boolean; back?: string; front: string }[] = [
  // men
  { male: true, front: `<path d="M20.5 29 q-1-15 11.5-15 q12.5 0 11.5 15 q-3-8 -11.5-8 q-8.5 0 -11.5 8z"/>` },
  { male: true, front: `<path d="M20.5 30 q-2-16 13-16 q11 1 10 13 q-6-7 -16-5 q-5 2 -7 8z"/>` },
  { male: true, front: `<g><circle cx="22.5" cy="23" r="4.5"/><circle cx="27" cy="18.5" r="5"/><circle cx="32.5" cy="17" r="5"/><circle cx="38" cy="18.5" r="5"/><circle cx="42" cy="23" r="4.5"/></g>` },
  { male: true, front: `<path d="M20.5 28 l1-10 l4 4 l2.5-8 l3.5 6 l3-7 l3 7 l3.5-5 l1 13 q-5-6 -11-6 q-6 0 -11 6z"/>` },
  { male: true, front: `<path d="M21.5 25.5 q1.5-9.5 10.5-9.5 q9 0 10.5 9.5 q-4.5-3.5 -10.5-3.5 q-6 0 -10.5 3.5z"/>` },
  { male: true, front: `<path d="M19.5 26 q0-14 12.5-14 q12.5 0 12.5 14z"/><rect x="19" y="22.5" width="26" height="5" rx="2.5" fill="#71717a"/>` },
  // women
  { male: false, back: `<path d="M19 30 q-1-16 13-16 q14 0 13 16 v21 h-26z"/>`, front: `<path d="M20.5 28 q2-12 11.5-12 q9.5 0 11.5 12 q-4-6 -11.5-6 q-7.5 0 -11.5 6z"/>` },
  { male: false, back: `<path d="M18 34 q-2-20 14-20 q16 0 14 20 q-1 5 -6 5 v-9 h-16 v9 q-5 0 -6-5z"/>`, front: `<path d="M20.5 29 q3-13 13.5-12 q9 1 9.5 11 q-9-5 -23 1z"/>` },
  { male: false, back: `<ellipse cx="44.5" cy="33" rx="4" ry="9.5"/>`, front: `<path d="M20.5 28 q1-12 11.5-12 q10.5 0 11.5 12 q-4.5-6.5 -11.5-6.5 q-7 0 -11.5 6.5z"/>` },
  { male: false, back: `<circle cx="32" cy="12.5" r="6"/>`, front: `<path d="M20.5 28 q1-12 11.5-12 q10.5 0 11.5 12 q-4.5-6.5 -11.5-6.5 q-7 0 -11.5 6.5z"/>` },
  { male: false, back: `<path d="M18 30 q-2-17 14-17 q16 0 14 17 q3 6 -1 12 q2 6 -3 10 h-20 q-5-4 -3-10 q-4-6 -1-12z"/>`, front: `<path d="M20.5 28.5 q2-12.5 11.5-12.5 q9.5 0 11.5 12.5 q-6-2.5 -11.5-9 q-5.5 6.5 -11.5 9z"/>` },
  { male: false, front: `<path d="M20.5 31 q-2.5-17 12.5-17 q12.5 1 11 14 q-4-5.5 -9-5.5 q-6 0 -10 4 q-3 1.5 -4.5 4.5z"/>` },
];

// 0 none, 1 round glasses, 2 sunglasses, 3 beard (men) / earrings (women)
function extra(kind: number, male: boolean, skin: string) {
  if (kind === 1)
    return `<g fill="none" stroke="${INK}" stroke-width="1.4"><circle cx="27.5" cy="31" r="3.3"/><circle cx="36.5" cy="31" r="3.3"/><path d="M30.8 31 h2.4"/></g>`;
  if (kind === 2)
    return `<g stroke="${INK}" stroke-width="1.4"><rect x="23.8" y="28.4" width="7.2" height="5.2" rx="1.2" fill="${INK}"/><rect x="33" y="28.4" width="7.2" height="5.2" rx="1.2" fill="${INK}"/><path d="M31 30.5 h2"/></g>`;
  if (kind === 3 && male)
    return `<path d="M21 31 q0 13 11 13 q11 0 11-13 q-2 6 -5 6 q-3-2 -6-2 q-3 0 -6 2 q-3 0 -5-6z" fill="${INK}"/><path d="M29.5 39.2 q2.5 1.4 5 0" stroke="${skin}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  if (kind === 3) return `<circle cx="20.3" cy="35" r="1.6" fill="${INK}"/><circle cx="43.7" cy="35" r="1.6" fill="${INK}"/>`;
  return "";
}

const HAIR_COUNT = HAIRS.length; // 12
const EXTRA_COUNT = 4;
const MOUTH_COUNT = 3;
const SHIRT_COUNT = 3;
const BG_COUNT = 3;
const LOOKS = HAIR_COUNT * EXTRA_COUNT;
/** Number of different people the generator can draw. */
export const AVATAR_VARIANTS = LOOKS * MOUTH_COUNT * SHIRT_COUNT * BG_COUNT;

/** The default look for a seed (an index into AVATAR_VARIANTS). */
export function avatarIndex(seed: string) {
  return hash(seed) % AVATAR_VARIANTS;
}

/**
 * Give every seed in the list its own avatar, so no two people online look the same.
 * Each person keeps their default look unless someone earlier in the list already has
 * that hair + glasses/beard combination; then they move to the next free one.
 */
export function uniqueAvatarIndexes(seeds: string[]) {
  const taken = new Set<number>();
  const takenLooks = new Set<number>();
  const result = new Map<string, number>();
  for (const seed of seeds) {
    if (result.has(seed)) continue;
    const start = avatarIndex(seed);
    let index = start;
    for (let step = 0; step < AVATAR_VARIANTS; step++) {
      const candidate = (start + step) % AVATAR_VARIANTS;
      if (taken.has(candidate)) continue;
      if (takenLooks.size < LOOKS && takenLooks.has(candidate % LOOKS)) continue;
      index = candidate;
      break;
    }
    taken.add(index);
    takenLooks.add(index % LOOKS);
    result.set(seed, index);
  }
  return result;
}

export function avatarSvg(index: number) {
  let n = index % AVATAR_VARIANTS;
  const hairI = n % HAIR_COUNT;
  n = Math.floor(n / HAIR_COUNT);
  const extraI = n % EXTRA_COUNT;
  n = Math.floor(n / EXTRA_COUNT);
  const mouthI = n % MOUTH_COUNT;
  n = Math.floor(n / MOUTH_COUNT);
  const shirtI = n % SHIRT_COUNT;
  n = Math.floor(n / SHIRT_COUNT);
  const bgI = n % BG_COUNT;

  const hair = HAIRS[hairI];
  const bg = ["#f4f4f5", "#e4e4e7", "#a1a1aa"][bgI];
  const skin = "#ffffff";
  const shirt = ["#18181b", "#71717a", "#fafafa"][shirtI];
  const mouth = [
    `<path d="M29 36.5 q3 2.6 6 0" stroke="${INK}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`,
    `<path d="M28.5 36 q3.5 4 7 0z" fill="${INK}"/>`,
    `<path d="M29.5 37 h5" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>`,
  ][mouthI];
  const neckline =
    shirtI === 2
      ? `<path d="M28 49 l4 5 l4-5" stroke="${INK}" stroke-width="1.4" fill="none" stroke-linejoin="round"/>`
      : "";

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><clipPath id="c"><circle cx="32" cy="32" r="32"/></clipPath><g clip-path="url(#c)"><rect width="64" height="64" fill="${bg}"/><g transform="translate(32 36) scale(1.22) translate(-32 -34)">` +
    `<g fill="${INK}">${hair.back ?? ""}</g>` +
    `<path d="M8 66 q0-17 24-18 q24 1 24 18z" fill="${shirt}" stroke="${INK}" stroke-width="1.5"/>` +
    `<rect x="28" y="39" width="8" height="10" rx="3" fill="${skin}" stroke="${INK}" stroke-width="1.5"/>` +
    neckline +
    `<ellipse cx="32" cy="30.5" rx="11.5" ry="12.5" fill="${skin}" stroke="${INK}" stroke-width="1.5"/>` +
    `<circle cx="27.5" cy="31" r="1.4" fill="${INK}"/><circle cx="36.5" cy="31" r="1.4" fill="${INK}"/>` +
    mouth +
    extra(extraI, hair.male, skin) +
    `<g fill="${INK}">${hair.front}</g></g></g></svg>`
  );
}

const avatarCache = new Map<number, string>();

/** Data URI for an avatar look (cached). */
export function avatarUri(index: number) {
  let uri = avatarCache.get(index);
  if (!uri) {
    uri = `data:image/svg+xml;utf8,${encodeURIComponent(avatarSvg(index))}`;
    avatarCache.set(index, uri);
  }
  return uri;
}

/* ---------- Profile (nickname + avatar seed, saved in the browser) ---------- */

// Single-word default names built from syllables ("Kavio", "Zelin", "Morix"…),
// giving tens of thousands of combinations.
const STARTS = ["ka", "ze", "mo", "ri", "lu", "va", "ny", "so", "ta", "ki", "be", "da", "fi", "jo", "le", "mi", "no", "pa", "qu", "ro", "sa", "ti", "vo", "wy", "xa", "yo", "za", "cy", "el", "ar", "is", "or"];
const MIDS = ["ra", "li", "no", "ve", "ta", "mi", "so", "ka", "ri", "lo", "ne", "vi", "da", "ru", "se", "zu", "ma", "ko", "te", "ly"];
const ENDS = ["", "", "n", "x", "r", "s", "l", "o", "a", "i", "th", "k", "ra", "on", "en", "ia"];

// Never generate these (EN/Filipino); a match triggers a re-roll.
const BLOCKED = /puta|puke|tite|gago|bobo|tanga|ulol|kupal|leche|shit|fuck|dick|cunt|slut|nigg|kantot|jakol|pokpok|sex|ass/i;

const OLD_DEFAULT = /^(Curious|Sunny|Quiet|Swift|Clever|Cosmic|Brave|Chill|Lucky|Witty|Bright|Calm) (Otter|Falcon|Panda|Comet|Fox|Koala|Pixel|Tiger|Owl|Lynx|Mango|Rocket)$/;

export function randomSeed() {
  return Math.random().toString(36).slice(2, 10);
}

export function randomNickname() {
  const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
  for (let tries = 0; tries < 30; tries++) {
    // 1–4 syllables: start + 0–2 middles + optional ending
    const r = Math.random();
    const middles = r < 0.3 ? 0 : r < 0.8 ? 1 : 2;
    let name = pick(STARTS);
    for (let i = 0; i < middles; i++) name += pick(MIDS);
    name += pick(ENDS);
    const awkward =
      name.length < 4 ||
      name.length > 9 ||
      /(.)\1/.test(name) || // doubled letters ("Voon", "Mii")
      /[aeiouy]{3}/.test(name) || // three vowels in a row ("Joriia")
      /^[aeiou][^aeiouy]+$/.test(name); // "Isth", "Orl"
    if (!awkward && !BLOCKED.test(name)) return name[0].toUpperCase() + name.slice(1);
  }
  return "Visitor";
}

const PROFILE_KEY = "community_profile";

export function loadProfile(): Profile {
  return isOwnerBrowser() ? { nickname: OWNER_NAME, seed: OWNER_SEED } : loadGuestProfile();
}

export function loadGuestProfile(): Profile {
  try {
    const saved = JSON.parse(localStorage.getItem(PROFILE_KEY) ?? "null");
    if (saved?.nickname && saved?.seed) {
      // Upgrade old two-word defaults ("Curious Otter") to a single name
      if (OLD_DEFAULT.test(saved.nickname)) {
        const upgraded = { ...saved, nickname: randomNickname() };
        saveProfile(upgraded);
        return upgraded;
      }
      return saved;
    }
  } catch {}
  const fresh = { nickname: randomNickname(), seed: randomSeed() };
  saveProfile(fresh);
  return fresh;
}

export function saveProfile(profile: Profile) {
  if (isOwnerSeed(profile.seed)) return; // the owner's identity comes from the cookie, not storage
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {}
}

/** Letters, numbers, spaces and . _ - only. */
export function cleanNickname(value: string) {
  return value.replace(/[^\p{L}\p{N} ._-]/gu, "").replace(/\s+/g, " ").trim().slice(0, NICK_MAX);
}

/* ---------- Formatting ---------- */

export function timeAgo(iso: string) {
  const s = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 45) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${Math.max(1, m)}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return d < 7 ? `${d}d ago` : new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
