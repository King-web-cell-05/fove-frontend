import { request } from "./api";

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

export const login = (payload: LoginPayload) =>
  post<CurrentUser>("/api/auth/login", payload);

export const logout = () => post("/api/auth/logout");

export const getCurrentUser = () => request<CurrentUser>("GET", "/api/auth/me");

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
