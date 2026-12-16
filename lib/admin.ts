import { API_URL, request } from "./api";
import type { CurrentUser } from "./auth";
import type { Paged, ReportDetails, ReportStatus, ReportSummary, Severity } from "./reports";

// This only decides what to show. The API checks the role on every request.
export const isAdmin = (user: CurrentUser) => user.roles.includes("Admin");

export const REVIEW_STAGES = ["Waiting", "MaybeFixed", "Verified", "Resolved", "Rejected"] as const;
export type ReviewStage = (typeof REVIEW_STAGES)[number];

export type ReviewSummary = ReportSummary & { photoCount: number; reportCount: number };

export type ReviewCounts = {
  waiting: number;
  /** Open, but enough people say that it is fixed */
  maybeFixed: number;
  verified: number;
  resolved: number;
  rejected: number;
};

export type ReviewDetails = {
  id: string;
  categoryId: number;
  category: string;
  severity: Severity;
  status: ReportStatus;
  roadName: string | null;
  latitude: number;
  longitude: number;
  createdAt: string;
  /** What people sent. Corrections never change these. */
  reports: {
    id: string;
    title: string;
    description: string;
    severity: Severity;
    reporterName: string;
    createdAt: string;
    photos: ReportDetails["photos"];
  }[];
  statusHistory: { status: ReportStatus; changedBy: string; changedAt: string }[];
  nextStatuses: ReportStatus[];
  /** How many people said that it is still there, or that it is fixed */
  stillThere: number;
  gone: number;
  mayBeFixed: boolean;
};

export type ReviewPayload = {
  /** What the admin was looking at, so the API notices changes by someone else */
  currentStatus: ReportStatus;
  status: ReportStatus;
  categoryId: number;
  severity: Severity;
  /** The admin checked it: the people who said it is fixed were wrong */
  stillThere?: boolean;
};

export type UserFilter = "all" | "verified" | "unverified";

export type UserSummary = {
  id: string;
  fullName: string;
  email: string;
  /** Entered the code sent to their email */
  isVerified: boolean;
  isSuspended: boolean;
  isAdmin: boolean;
  reportCount: number;
  createdAt: string;
};

export type UserCounts = { total: number; verified: number; unverified: number };

export const getUserCounts = () =>
  request<UserCounts>("GET", "/api/admin/users/counts");

export function getUsers(filter: UserFilter, search: string, page: number) {
  const query = new URLSearchParams({ page: String(page), pageSize: "20" });
  if (filter !== "all") query.set("verified", String(filter === "verified"));
  if (search) query.set("search", search);
  return request<Paged<UserSummary>>("GET", `/api/admin/users?${query}`);
}

export const setSuspended = (id: string, suspended: boolean) =>
  request("POST", `/api/admin/users/${encodeURIComponent(id)}/suspension`, { suspended });

export const getReviewCounts = () =>
  request<ReviewCounts>("GET", "/api/admin/hazards/counts");

export const getReviewList = (stage: ReviewStage, page: number) =>
  request<Paged<ReviewSummary>>(
    "GET",
    `/api/admin/hazards?stage=${stage}&page=${page}&pageSize=20`
  );

export const getReview = (id: string) =>
  request<ReviewDetails>("GET", `/api/admin/hazards/${encodeURIComponent(id)}`);

export const saveReview = (id: string, payload: ReviewPayload) =>
  request<ReviewDetails>(
    "POST",
    `/api/admin/hazards/${encodeURIComponent(id)}/review`,
    payload
  );

export const reviewPhotoUrl = (hazardId: string, photoId: string) =>
  `${API_URL}/api/admin/hazards/${hazardId}/photos/${photoId}`;
