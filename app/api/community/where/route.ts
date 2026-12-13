// app/api/community/where/route.ts
// Locations for the community chat's map. Only city-level places, never exact positions.
//   GET                → the visitor's own approximate place (from their IP, like chat messages)
//   GET ?q=Quezon City → map coordinates for a Philippine city name (for recent messages)

import { PH_SUBDIVISIONS } from "@/data/ph-provinces";
import { clientIp, lookupGeo, placeLabel, vercelGeo } from "@/lib/ph-geo";

export const runtime = "nodejs";

type Place = { city: string | null; country: string | null; lat: number | null; lng: number | null };

const num = (v: string | null | undefined) => {
  const n = Number(v);
  return v != null && v !== "" && Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
};

async function myPlace(request: Request): Promise<Place> {
  // Same source as chat messages, so the map and the message labels agree
  const geo = (await lookupGeo(clientIp(request))) ?? vercelGeo(request);
  if (!geo) return { city: null, country: null, lat: null, lng: null };
  const country = geo.country && /^[A-Z]{2}$/.test(geo.country) ? geo.country : null;
  return {
    city: placeLabel(geo)?.slice(0, 60) ?? null,
    country,
    lat: num(geo.lat == null ? null : String(geo.lat)),
    lng: num(geo.lng == null ? null : String(geo.lng)),
  };
}

// City name → coordinates, cached per server instance (OpenStreetMap asks callers to cache)
const cityCache = new Map<string, { lat: number; lng: number } | null>();

async function cityCoords(name: string) {
  const key = name.toLowerCase();
  if (cityCache.has(key)) return cityCache.get(key) ?? null;
  // A province code label (e.g. "Cebu") geocodes fine too
  const query = PH_SUBDIVISIONS[name.toUpperCase()] ?? name;
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=ph&accept-language=en&q=${encodeURIComponent(query)}`,
      { headers: { "User-Agent": "portfolio-community-chat/1.0" }, signal: AbortSignal.timeout(3000) }
    );
    if (!res.ok) return null; // don't cache failures, try again later
    const [hit] = (await res.json()) as { lat?: string; lon?: string }[];
    const coords = hit?.lat && hit?.lon ? { lat: num(hit.lat)!, lng: num(hit.lon)! } : null;
    if (cityCache.size > 2000) cityCache.clear();
    cityCache.set(key, coords);
    return coords;
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim().slice(0, 60);
  if (q) {
    if (!/^[\p{L}\p{N} .,'()-]+$/u.test(q)) return Response.json({ error: "Invalid place." }, { status: 400 });
    const coords = await cityCoords(q);
    return Response.json(coords ?? { lat: null, lng: null }, {
      headers: coords ? { "Cache-Control": "public, s-maxage=2592000, max-age=86400" } : {},
    });
  }
  return Response.json(await myPlace(request), { headers: { "Cache-Control": "private, no-store" } });
}
