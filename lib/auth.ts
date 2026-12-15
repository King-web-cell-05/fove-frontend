const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

export type LoginPayload = {
  email: string;
  password: string;
  rememberMe: boolean;
};

export type RegisterPayload = {
  fullName: string;
  email: string;
  password: string;
};

export type AuthResult =
  | { ok: true; data: unknown }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

// The parts of an API response body this module reads
type ApiBody = { message?: string; title?: string; errors?: unknown };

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

async function post(path: string, body: unknown): Promise<AuthResult> {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    });

    let data: ApiBody | null = null;
    try {
      data = await res.json();
    } catch {
      /* empty or non-JSON response */
    }

    if (!res.ok) {
      const fieldErrors = mapFieldErrors(data?.errors);

      let message: string =
        data?.message ??
        data?.title ??
        "Something went wrong. Please try again.";

      if (res.status === 401) message = data?.message ?? "Incorrect email or password.";
      else if (res.status === 409) message = data?.message ?? "An account with this email already exists.";
      else if (res.status === 400 && !data?.message) message = "Please check the details you entered.";
      else if (res.status >= 500) message = "Something went wrong on our side. Please try again shortly.";

      return {
        ok: false,
        message,
        fieldErrors: Object.keys(fieldErrors).length ? fieldErrors : undefined,
      };
    }

    return { ok: true, data };
  } catch {
    return {
      ok: false,
      message:
        "We couldn't reach the server. Please check your connection and try again.",
    };
  }
}

export const login = (payload: LoginPayload) => post("/api/auth/login", payload);
export const register = (payload: RegisterPayload) => post("/api/auth/register", payload);