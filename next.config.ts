import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// Online, the browser only talks to this website, which passes /api requests on to
// the API. The login cookie then belongs to the website's own address. Cookies from
// a second address are refused by many browsers.
const API_ORIGIN = process.env.API_ORIGIN?.trim().replace(/\/+$/, "");
if (API_ORIGIN && !/^(https:\/\/[^/]+|http:\/\/localhost:\d+)$/.test(API_ORIGIN)) {
  throw new Error("API_ORIGIN must be only an address, such as https://api.example.com");
}
// The API only answers requests that carry this key. proxy.ts adds it.
if (API_ORIGIN && !process.env.API_PROXY_KEY?.trim()) {
  throw new Error("API_ORIGIN also needs API_PROXY_KEY");
}

// Where the browser sends API requests. Empty means this website's own address.
const API_URL = API_ORIGIN
  ? ""
  : (process.env.NEXT_PUBLIC_API_URL ?? (isDev ? "http://localhost:5282" : ""));

// What the pages may load and contact. Anything else is blocked by the browser.
// Next.js puts small scripts inside the page, which is why 'unsafe-inline' is needed.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${API_URL} https://tile.openstreetmap.org https://*.tile.openstreetmap.org https://*.wikimedia.org`,
  "font-src 'self' data:",
  `connect-src 'self' ${API_URL} https://photon.komoot.io${isDev ? " ws: wss:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "geolocation=(self), camera=(), microphone=()" },
  // Browsers ignore this on http, so it does not affect localhost
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  env: { NEXT_PUBLIC_API_URL: API_URL },
  async rewrites() {
    return API_ORIGIN
      ? [{ source: "/api/:path*", destination: `${API_ORIGIN}/api/:path*` }]
      : [];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
