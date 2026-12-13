// app/opengraph-image.tsx
// Link preview image (LinkedIn, Messenger, X, etc.), generated at build time.

import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { site, siteTitle } from "@/data/site";

export const alt = siteTitle;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const photo = await readFile(join(process.cwd(), "public", site.photo), "base64");
  const mime = /\.png$/i.test(site.photo) ? "image/png" : "image/jpeg";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 64,
          padding: "0 88px",
          background: "#ffffff",
          backgroundImage: "radial-gradient(circle at 1px 1px, rgba(24,24,27,0.16) 1px, transparent 0)",
          backgroundSize: "28px 28px",
          color: "#18181b",
          fontFamily: "sans-serif",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`data:${mime};base64,${photo}`}
          alt=""
          width={300}
          height={400}
          style={{
            width: 300,
            height: 400,
            objectFit: "cover",
            borderRadius: 24,
            border: "4px solid #e4e4e7",
          }}
        />

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              alignSelf: "flex-start",
              padding: "8px 18px",
              borderRadius: 999,
              border: "2px solid #e4e4e7",
              background: "#f4f4f5",
              fontSize: 24,
              color: "#52525b",
            }}
          >
            <div style={{ width: 12, height: 12, borderRadius: 999, background: "#18181b" }} />
            {site.status}
          </div>

          <div style={{ fontSize: 68, fontWeight: 700, letterSpacing: -2, lineHeight: 1.05 }}>
            {site.name}
          </div>

          <div style={{ fontSize: 34, color: "#52525b" }}>
            {site.role}
          </div>

          <div style={{ marginTop: 18, fontSize: 28, color: "#a1a1aa" }}>{site.domain}</div>
        </div>
      </div>
    ),
    { ...size }
  );
}
