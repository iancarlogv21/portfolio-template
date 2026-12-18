import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { OWNER_NAME, OWNER_SEED } from "./community";

export const OWNER_COOKIE = "chat_owner";
export const OWNER_HINT_COOKIE = "chat_owner_on"; // readable by the page, only switches the UI (same name in lib/community.ts)

// Raise to sign the owner out of every browser.
const SESSION_VERSION = 2;

export function ownerToken() {
  const key = process.env.CHAT_OWNER_KEY;
  return key && key.length >= 16 ? createHash("sha256").update(`chat-owner:v${SESSION_VERSION}:${key}`).digest("hex") : null;
}

function same(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function keyMatches(key: string | null) {
  const expected = process.env.CHAT_OWNER_KEY;
  return !!key && !!expected && expected.length >= 16 && same(key, expected);
}

export function isOwnerToken(value: string | undefined) {
  const token = ownerToken();
  return !!token && !!value && same(value, token);
}

export function isOwnerRequest(request: Request) {
  const token = ownerToken();
  if (!token) return false;
  const cookie = request.headers.get("cookie") ?? "";
  const value = cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${OWNER_COOKIE}=`))
    ?.slice(OWNER_COOKIE.length + 1);
  return !!value && same(value, token);
}

export function presencePass(key: string, exp: number) {
  const token = ownerToken();
  return token ? createHmac("sha256", token).update(`presence:${key}:${exp}`).digest("hex") : null;
}

export function presencePassValid(key: string, exp: number, pass: string) {
  const expected = presencePass(key, exp);
  return !!expected && same(pass, expected);
}

export function isReservedIdentity(nickname: string, seed: string) {
  return seed === OWNER_SEED || nickname.trim().toLowerCase() === OWNER_NAME.toLowerCase();
}
