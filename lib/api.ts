// Set in next.config.ts. Empty when the website passes API requests on itself.
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

export type ApiResult<T = unknown> =
  | { ok: true; data: T }
  | {
      ok: false;
      /** HTTP status, or 0 when the server could not be reached */
      status: number;
      /** Machine-readable reason, such as "emailNotVerified" */
      code?: string;
      ownerToken?: string;
      message: string;
      fieldErrors?: Record<string, string>;
      retryAfterSeconds?: number;
    };

// Errors from the API use the standard "problem details" shape.
// "detail" is written for users; "title" is only the HTTP status name.
type ProblemBody = {
  code?: string;
  ownerToken?: string;
  detail?: string;
  errors?: unknown;
  retryAfterSeconds?: number;
};

// ASP.NET validation errors look like { errors: { Email: ["..."] } }.
// Convert keys to camelCase so they match our form fields.
function mapFieldErrors(errors: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (errors && typeof errors === "object") {
    for (const [key, value] of Object.entries(errors as Record<string, unknown>)) {
      const msg = Array.isArray(value) ? value[0] : value;
      if (typeof msg === "string") {
        out[key.charAt(0).toLowerCase() + key.slice(1)] = msg;
      }
    }
  }
  return out;
}

function fallbackMessage(status: number): string {
  if (status === 400) return "Please check the details you entered.";
  if (status === 401) return "Please sign in to continue.";
  if (status === 403) {
    return "Only admins can use this page. If you just became one, sign out and in again.";
  }
  if (status === 429) return "Too many attempts. Please wait a moment and try again.";
  return "Something went wrong on our side. Please try again shortly.";
}

/** Stopped when the user signs out, see stopRequests */
let running = new AbortController();

/** A late answer could bring the login cookie back, so none may arrive after signing out. */
export function stopRequests() {
  running.abort();
  running = new AbortController();
}

const RETRY_PAUSE = 1200;

/** Asks once more when a question got lost, such as when a phone changes network. */
export async function request<T>(
  method: "GET" | "POST",
  path: string,
  /** A file is sent as it is, anything else as JSON */
  body?: unknown
): Promise<ApiResult<T>> {
  const { signal } = running;
  const first = await send<T>(method, path, signal, body);
  const lost = !first.ok && [0, 502, 504].includes(first.status);
  // Sending something twice could save it twice
  if (method !== "GET" || !lost || signal.aborted) return first;

  await new Promise((resolve) => setTimeout(resolve, RETRY_PAUSE));
  return signal.aborted ? first : send<T>(method, path, signal);
}

async function send<T>(
  method: "GET" | "POST",
  path: string,
  signal: AbortSignal,
  body?: unknown
): Promise<ApiResult<T>> {
  const isFile = body instanceof Blob;

  try {
    const res = await fetch(`${API_URL}${path}`, {
      method,
      headers: body
        ? { "Content-Type": isFile ? body.type : "application/json" }
        : undefined,
      credentials: "include",
      signal,
      body: isFile ? body : body ? JSON.stringify(body) : undefined,
    });

    let data: unknown = null;
    try {
      data = await res.json();
    } catch {
      /* empty or non-JSON response */
    }

    if (res.ok) return { ok: true, data: data as T };

    const problem = (data ?? {}) as ProblemBody;
    const fieldErrors = mapFieldErrors(problem.errors);

    return {
      ok: false,
      status: res.status,
      code: problem.code,
      ownerToken: problem.ownerToken,
      message: problem.detail ?? fallbackMessage(res.status),
      fieldErrors: Object.keys(fieldErrors).length ? fieldErrors : undefined,
      retryAfterSeconds: problem.retryAfterSeconds,
    };
  } catch {
    return {
      ok: false,
      status: 0,
      message:
        "We couldn't reach the server. Please check your connection and try again.",
    };
  }
}
