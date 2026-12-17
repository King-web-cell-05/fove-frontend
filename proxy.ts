import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Online, next.config.ts passes /api requests on to the API. This adds the key that
 * proves they come from this website, and the visitor's address for the sign-in limit.
 */
export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  // Never trust these from a browser
  headers.delete("x-fove-proxy-key");
  headers.delete("x-fove-visitor-ip");

  const key = process.env.API_PROXY_KEY?.trim();
  if (key) {
    headers.set("x-fove-proxy-key", key);
    // Vercel writes this header itself, so a visitor cannot choose it
    const visitor = headers.get("x-forwarded-for")?.split(",")[0].trim();
    if (visitor) headers.set("x-fove-visitor-ip", visitor);
  }

  return NextResponse.next({ request: { headers } });
}

export const config = { matcher: "/api/:path*" };
