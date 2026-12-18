// Set in next.config.ts. Empty when the website passes API requests on itself.
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

export type ApiResult<T = unknown> =
  | { ok: true; data: T }
  | {
      ok: false;
      /** HTTP status, or 0 when the server could not be reached */
      status: number;
      /** False when the answer came from the website or the network, not the API */
      fromApi?: boolean;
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
  if (status >= 502 && status <= 504) {
    return "FOVE's server is not answering yet. Please try again in a minute.";
  }
  return "Something went wrong on our side. Please try again shortly.";
}

/** Stopped when the user signs out, see stopRequests */
let running = new AbortController();

/** A late answer could bring the login cookie back, so none may arrive after signing out. */
export function stopRequests() {
  running.abort();
  running = new AbortController();
}

/**
 * Pauses before asking again. Together about a minute, which is how long the free
 * server can take to wake up after a quiet time.
 */
const RETRY_PAUSES = [1500, 3000, 5000, 8000, 10_000, 12_000, 15_000, 15_000];

type Options = {
  /** Only reads, so asking twice is harmless. Always true for GET. */
  repeatable?: boolean;
};

/**
 * Keeps asking while the server wakes up or a phone changes network. The website
 * answers 502 or 504 when the server does not, and the server itself never does.
 */
export async function request<T>(
  method: "GET" | "POST",
  path: string,
  /** A file is sent as it is, anything else as JSON */
  body?: unknown,
  { repeatable = method === "GET" }: Options = {}
): Promise<ApiResult<T>> {
  const { signal } = running;
  let answer = await send<T>(method, path, signal, body);

  for (const pause of RETRY_PAUSES) {
    const lost = !answer.ok && [0, 502, 503, 504].includes(answer.status) && !answer.fromApi;
    // Without internet, waiting does not help, and the user should know at once.
    // Sending something twice could save it twice.
    if (!lost || !repeatable || signal.aborted || !navigator.onLine) return answer;

    await new Promise((resolve) => setTimeout(resolve, pause));
    if (signal.aborted) return answer;
    answer = await send<T>(method, path, signal, body);
  }
  return answer;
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
      fromApi: problem.detail !== undefined || problem.errors !== undefined,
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
