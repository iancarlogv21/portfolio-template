// app/api/community/owner/presence/route.ts
// Lets "viewing now" show the owner only when it really is them.
//   POST { key }           → signed-in owner only: a short-lived pass for that one connection
//   GET ?key=&exp=&pass=   → other visitors' browsers check a pass here

import { isOwnerRequest, presencePass, presencePassValid } from "@/lib/chat-owner";

export const runtime = "nodejs";

const LIFETIME_MS = 5 * 60 * 1000; // the owner's browser renews it well before this
const KEY = /^[a-z0-9]{6,40}$/i;
const headers = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  if (!isOwnerRequest(request)) return Response.json({ error: "Not signed in." }, { status: 401, headers });
  const payload = (await request.json().catch(() => null)) as { key?: unknown } | null;
  const key = payload?.key;
  if (typeof key !== "string" || !KEY.test(key)) {
    return Response.json({ error: "Invalid request." }, { status: 400, headers });
  }
  const exp = Date.now() + LIFETIME_MS;
  return Response.json({ exp, pass: presencePass(key, exp) }, { headers });
}

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams;
  const key = q.get("key") ?? "";
  const exp = Number(q.get("exp"));
  const left = exp - Date.now();
  const ok = KEY.test(key) && left > 0 && left <= LIFETIME_MS && presencePassValid(key, exp, q.get("pass") ?? "");
  // Time left instead of a clock time, so a visitor's wrong clock doesn't matter
  return Response.json({ left: ok ? left : 0 }, { headers });
}
