import type { NextRequest } from "next/server";

/**
 * The login is one cookie that only servers can remove. The website removes it here by
 * itself, so signing out is immediate even while the API is still waking up.
 */
export async function POST(request: NextRequest) {
  // Other websites must not be able to sign people out
  const from = request.headers.get("sec-fetch-site");
  if (from && from !== "same-origin") return new Response(null, { status: 403 });

  const headers = new Headers({ "Cache-Control": "no-store" });
  // A long cookie is split into fove.sessionC1, fove.sessionC2 and so on
  const names = request.cookies
    .getAll()
    .map(({ name }) => name)
    .filter((name) => /^fove\.session(C\d+)?$/.test(name));
  const secure = request.nextUrl.protocol === "https:" ? "; Secure" : "";
  for (const name of names) {
    headers.append("Set-Cookie", `${name}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax${secure}`);
  }
  return new Response(null, { status: 204, headers });
}
