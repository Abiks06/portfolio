import type { NextConfig } from "next";

// Baseline hardening. No script CSP: Next's inline scripts would need per-request
// nonces, which would make the prerendered page dynamic.
const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Project screenshots, from this repo's `screenshots` branch. URLs carry the commit, so they never change.
    remotePatterns: [{ protocol: "https", hostname: "raw.githubusercontent.com", pathname: "/Abiks06/**" }],
    minimumCacheTTL: 2678400,
  },
};

export default nextConfig;
