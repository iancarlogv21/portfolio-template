import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Let browsers keep images, sounds and fonts for a week, so repeat visits load instantly.
  // So when replacing a file in /public, save it under a new name: browsers keep showing the old one otherwise.
  async headers() {
    return [
      {
        // Security headers for every page and API response
        source: "/:path*",
        headers: [
          // Other sites can't show this site inside a frame (stops clickjacking)
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          // Browsers use the declared file type instead of guessing (a "picture" can't run as a script)
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Other sites only see the domain a visitor came from, not the full address
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // The site never needs these, so nothing on it (or embedded in it) can ask for them
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
        ],
      },
      {
        source: "/:all*(webp|png|jpg|jpeg|svg|ico|mp3|mp4|woff2)",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      },
    ];
  },
};

export default nextConfig;
