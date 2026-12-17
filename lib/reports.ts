import { API_URL, request } from "./api";
import { shrinkPhoto } from "./shrinkPhoto";

export const SEVERITIES = [
  { value: "Low", hint: "Easy to avoid" },
  { value: "Moderate", hint: "Drivers must slow down" },
  { value: "High", hint: "Could damage a vehicle" },
  { value: "Critical", hint: "Could cause a serious crash" },
] as const;

export type Severity = (typeof SEVERITIES)[number]["value"];

export const STATUS_LABELS = {
  Submitted: "Submitted",
  UnderReview: "Under review",
  FurtherInspection: "Further inspection",
  Verified: "Verified",
  InProgress: "In progress",
  Resolved: "Resolved",
  Rejected: "Rejected",
} as const;

export type ReportStatus = keyof typeof STATUS_LABELS;

// Same limits as the API. The API makes the final decision.
export const REPORT_AREA = { south: 4, north: 14, west: 2.5, east: 15 };

export const MAX_PHOTOS = 4;

export type Category = { id: number; name: string };

export type ReportSummary = {
  id: string;
  title: string;
  category: string;
  severity: Severity;
  status: ReportStatus;
  roadName: string | null;
  createdAt: string;
};

export type ReportDetails = ReportSummary & {
  description: string;
  latitude: number;
  longitude: number;
  statusHistory: { status: ReportStatus; changedAt: string }[];
  photos: { id: string; width: number; height: number }[];
};

export type Paged<T> = {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
};

export type CreateReportPayload = {
  title: string;
  description: string;
  categoryId: number;
  severity: Severity;
  roadName: string;
  latitude: number;
  longitude: number;
  /** Adds the report to a hazard that is already known */
  hazardId?: string;
};

export const getCategories = () =>
  request<Category[]>("GET", "/api/reports/categories");

export const createReport = (payload: CreateReportPayload) =>
  request<ReportDetails>("POST", "/api/reports", payload);

export const getReports = (page: number, pageSize = 10) =>
  request<Paged<ReportSummary>>(
    "GET",
    `/api/reports?page=${page}&pageSize=${pageSize}`
  );

export type ReportCounts = {
  total: number;
  waiting: number;
  verified: number;
  resolved: number;
  rejected: number;
};

export const getReportCounts = () =>
  request<ReportCounts>("GET", "/api/reports/counts");

export const getReport = (id: string) =>
  request<ReportDetails>("GET", `/api/reports/${encodeURIComponent(id)}`);

export const photoUrl = (reportId: string, photoId: string) =>
  `${API_URL}/api/reports/${reportId}/photos/${photoId}`;

/**
 * Uploads photos one at a time, which is kinder to slow connections.
 * One failure does not stop the rest.
 */
export async function uploadPhotos(
  reportId: string,
  files: File[],
  onProgress: (text: string) => void
) {
  let failed = 0;
  let message: string | null = null;

  for (const [index, file] of files.entries()) {
    onProgress(
      files.length === 1
        ? "Uploading photo…"
        : `Uploading photo ${index + 1} of ${files.length}…`
    );
    const res = await request(
      "POST",
      `/api/reports/${encodeURIComponent(reportId)}/photos`,
      await shrinkPhoto(file)
    );
    if (!res.ok) {
      failed += 1;
      message = res.message;
    }
  }

  return { failed, message };
}

export function formatDate(iso: string, withTime = false) {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: withTime ? "short" : undefined,
  }).format(new Date(iso));
}
