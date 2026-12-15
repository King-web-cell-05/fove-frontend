const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5282";

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type LoginPayload = {
  email: string;
  password: string;
  rememberMe: boolean;
};

export type RegisterPayload = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
};

export type RegisterResponse = {
  email: string;
  emailSent: boolean;
  retryAfterSeconds: number;
};

export type CurrentUser = {
  fullName: string;
  email: string;
  roles: string[];
};

export type AuthResult<T = unknown> =
  | { ok: true; data: T }
  | {
      ok: false;
      /** HTTP status, or 0 when the server could not be reached */
      status: number;
      /** Machine-readable reason, such as "emailNotVerified" */
      code?: string;
      message: string;
      fieldErrors?: Record<string, string>;
      retryAfterSeconds?: number;
    };

// Errors from the API use the standard "problem details" shape.
// "detail" is written for users; "title" is only the HTTP status name.
type ProblemBody = {
  code?: string;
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
  if (status === 401) return "Incorrect email or password.";
  if (status === 409) return "An account with this email already exists.";
  if (status === 429) return "Too many attempts. Please wait a moment and try again.";
  return "Something went wrong on our side. Please try again shortly.";
}

async function request<T>(
  method: "GET" | "POST",
  path: string,
  body?: unknown
): Promise<AuthResult<T>> {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      credentials: "include",
      body: body ? JSON.stringify(body) : undefined,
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

const post = <T>(path: string, body?: unknown) => request<T>("POST", path, body);

export const login = (payload: LoginPayload) =>
  post<CurrentUser>("/api/auth/login", payload);

export const logout = () => post("/api/auth/logout");

export const getCurrentUser = () => request<CurrentUser>("GET", "/api/auth/me");

export const register = (payload: RegisterPayload) =>
  post<RegisterResponse>("/api/auth/register", payload);

export const verifyEmail = (payload: { email: string; code: string }) =>
  post("/api/auth/verify-email", payload);

export const resendVerification = (payload: { email: string }) =>
  post<{ retryAfterSeconds: number }>("/api/auth/resend-verification", payload);
