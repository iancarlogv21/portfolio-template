import { PH_SUBDIVISIONS } from "@/data/ph-provinces";

export type Geo = { country: string | null; regionCode: string; city: string | null; lat?: number | null; lng?: number | null };

export function placeLabel({ country, regionCode, city }: Geo) {
  const name = city?.replace(/^City of /i, "").trim();
  if (name) return name;
  if (country !== "PH") return null;
  return PH_SUBDIVISIONS[regionCode.toUpperCase()] ?? null;
}

const isPublicIp = (ip: string) =>
  !!ip && ip !== "unknown" && !/^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|::1$|fc|fd|fe80)/i.test(ip);

const geoCache = new Map<string, { at: number; geo: Geo | null }>();
const GEO_TTL = 6 * 60 * 60 * 1000;

export async function lookupGeo(ip: string): Promise<Geo | null> {
  const key = isPublicIp(ip) ? ip : "";
  const hit = key ? geoCache.get(key) : undefined;
  if (hit && Date.now() - hit.at < GEO_TTL) return hit.geo;
  try {
    const res = await fetch(
      `https://ipwho.is/${encodeURIComponent(key)}?fields=success,country_code,region_code,city,latitude,longitude`,
      { signal: AbortSignal.timeout(1500) }
    );
    const j = (await res.json()) as {
      success?: boolean; country_code?: string; region_code?: string; city?: string; latitude?: number; longitude?: number;
    };
    if (!j.success) return null;
    const geo: Geo = {
      country: j.country_code ?? null,
      regionCode: j.region_code ?? "",
      city: j.city ?? null,
      lat: typeof j.latitude === "number" ? j.latitude : null,
      lng: typeof j.longitude === "number" ? j.longitude : null,
    };
    if (key) {
      if (geoCache.size > 5000) geoCache.clear();
      geoCache.set(key, { at: Date.now(), geo });
    }
    return geo;
  } catch {
    return null;
  }
}

export const clientIp = (request: Request) =>
  request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "";

export function vercelGeo(request: Request): Geo | null {
  const country = request.headers.get("x-vercel-ip-country");
  if (!country || !/^[A-Z]{2}$/.test(country)) return null;
  const decode = (v: string | null) => {
    if (!v) return null;
    try {
      return decodeURIComponent(v).slice(0, 60);
    } catch {
      return v.slice(0, 60);
    }
  };
  const n = (v: string | null) => (v && Number.isFinite(Number(v)) ? Number(v) : null);
  return {
    country,
    regionCode: request.headers.get("x-vercel-ip-country-region") ?? "",
    city: decode(request.headers.get("x-vercel-ip-city")),
    lat: n(request.headers.get("x-vercel-ip-latitude")),
    lng: n(request.headers.get("x-vercel-ip-longitude")),
  };
}
