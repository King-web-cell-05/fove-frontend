import { request, stopRequests, type ApiResult } from "./api";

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
  ownerToken: string;
};

export type CurrentUser = {
  fullName: string;
  email: string;
  roles: string[];
};

const post = <T>(path: string, body?: unknown) => request<T>("POST", path, body);

const NAME_KEY = "fove.first-name";

/**
 * The first name of whoever used this device last, so the dashboard can open before the
 * API answers. It is only a greeting. The API still decides who is signed in.
 */
export function rememberedName() {
  try {
    return localStorage.getItem(NAME_KEY);
  } catch {
    return null;
  }
}

function rememberName(user: CurrentUser | null) {
  try {
    if (user) localStorage.setItem(NAME_KEY, firstName(user));
    else localStorage.removeItem(NAME_KEY);
  } catch {
    /* Storage is full or blocked. Then the dashboard waits for the API. */
  }
}

export const firstName = (user: CurrentUser) => user.fullName.split(" ")[0];

export async function login(payload: LoginPayload) {
  const res = await post<CurrentUser>("/api/auth/login", payload);
  if (res.ok) rememberName(res.data);
  return res;
}

/** Handled by this website itself, see app/sign-out/route.ts. False when it failed. */
export async function logout() {
  stopRequests();
  try {
    const res = await fetch("/sign-out", {
      method: "POST",
      signal: AbortSignal.timeout(15_000),
    });
    if (res.ok) rememberName(null);
    return res.ok;
  } catch {
    return false;
  }
}

let asking: Promise<ApiResult<CurrentUser>> | null = null;

/** The header and the page both ask when a page opens. They share one answer. */
export function getCurrentUser() {
  asking ??= askCurrentUser().finally(() => {
    asking = null;
  });
  return asking;
}

async function askCurrentUser() {
  const res = await request<CurrentUser>("GET", "/api/auth/me");
  if (res.ok) rememberName(res.data);
  else if (res.status === 401) rememberName(null);
  return res;
}

export const register = (payload: RegisterPayload) =>
  post<RegisterResponse>("/api/auth/register", payload);

export const forgotPassword = (payload: { email: string }) =>
  post<{ retryAfterSeconds: number }>("/api/auth/forgot-password", payload);

export const resetPassword = (payload: {
  email: string;
  code: string;
  password: string;
  confirmPassword: string;
}) => post("/api/auth/reset-password", payload);

export const verifyEmail = (payload: { email: string; code: string; ownerToken: string }) =>
  post("/api/auth/verify-email", payload);

export const resendVerification = (payload: { email: string }) =>
  post<{ retryAfterSeconds: number }>("/api/auth/resend-verification", payload);
