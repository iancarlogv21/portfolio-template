// app/api/community/owner/route.ts
//   POST { key }   → signs this browser in as the owner (chat under your own name); used by the /owner page
//   GET ?logout    → signs out, then back to the home page
// The key only travels in the request body, so it never lands in browser history or server logs.

import { OWNER_COOKIE, OWNER_HINT_COOKIE, keyMatches, ownerToken } from "@/lib/chat-owner";

export const runtime = "nodejs";

const YEAR = 60 * 60 * 24 * 365;

// Best-effort per-instance limit on sign-in attempts: 5 wrong keys per 15 minutes per IP
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS = 5;
const fails = new Map<string, number[]>();

function recentFails(ip: string) {
  const now = Date.now();
  const list = (fails.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  fails.set(ip, list);
  if (fails.size > 5000) fails.clear();
  return list;
}

function cookieFlags(request: Request) {
  return `Path=/; SameSite=Lax${new URL(request.url).protocol === "https:" ? "; Secure" : ""}`;
}

export async function POST(request: Request) {
  const token = ownerToken();
  if (!token) return Response.json({ error: "Owner sign-in isn't set up." }, { status: 503 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const list = recentFails(ip);
  if (list.length >= MAX_FAILS) {
    return Response.json({ error: "Too many tries. Please wait 15 minutes." }, { status: 429 });
  }

  let key: unknown;
  try {
    key = ((await request.json()) as { key?: unknown })?.key;
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  if (typeof key !== "string" || !keyMatches(key)) {
    list.push(Date.now());
    return Response.json({ error: "That key isn't right." }, { status: 401 });
  }

  const flags = cookieFlags(request);
  const headers = new Headers({ "Cache-Control": "no-store" });
  headers.append("Set-Cookie", `${OWNER_COOKIE}=${token}; Max-Age=${YEAR}; HttpOnly; ${flags}`);
  headers.append("Set-Cookie", `${OWNER_HINT_COOKIE}=1; Max-Age=${YEAR}; ${flags}`);
  return Response.json({ ok: true }, { headers });
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  if (!url.searchParams.has("logout")) return new Response("Not found", { status: 404 });

  const flags = cookieFlags(request);
  const headers = new Headers({ Location: new URL("/", url).toString(), "Cache-Control": "no-store" });
  headers.append("Set-Cookie", `${OWNER_COOKIE}=; Max-Age=0; HttpOnly; ${flags}`);
  headers.append("Set-Cookie", `${OWNER_HINT_COOKIE}=; Max-Age=0; ${flags}`);
  return new Response(null, { status: 303, headers });
}
