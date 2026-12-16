import { request } from "./api";
import type { ApiResult } from "./api";
import type { Severity } from "./reports";

export type Stage = "Reported" | "Verified" | "Resolved";

export type MapHazard = {
  id: string;
  category: string;
  severity: Severity;
  stage: Stage;
  roadName: string | null;
  latitude: number;
  longitude: number;
  reportedAt: string;
  /** Only set on hazards the signed-in user reported */
  ownReportId: string | null;
  reportCount: number;
  /** How many people said that it is still there, or that it is fixed */
  stillThere: number;
  gone: number;
  /** Enough people say it is fixed to doubt it. Our team has not confirmed it. */
  mayBeFixed: boolean;
  /** True for "still there", null when the user has not answered */
  myAnswer: boolean | null;
};

/** A hazard that may be the one someone is about to report */
export type SameHazard = Pick<
  MapHazard,
  "id" | "category" | "severity" | "stage" | "roadName" | "reportedAt" | "ownReportId" | "reportCount"
> & { distanceMetres: number };

export type Area = { south: number; west: number; north: number; east: number };

export type MapView = Area & {
  /** Latitude, longitude */
  center: [number, number];
  zoom: number;
};

/** Empty text means "any" */
export type MapFilters = {
  categoryId: string;
  severity: Severity | "";
  stage: Stage | "";
};

export type HazardPage = { hazards: MapHazard[]; truncated: boolean };

// Size changes as well as colour, so severity does not depend on colour alone.
// No green: even a minor hazard should not look like "safe".
export const SEVERITY_PIN: Record<Severity, { color: string; size: number }> = {
  Low: { color: "#dfc02c", size: 20 },
  Moderate: { color: "#e88a24", size: 24 },
  High: { color: "#d9402f", size: 28 },
  Critical: { color: "#7f1d1d", size: 33 },
};

export const STAGE_LABELS: Record<Stage, string> = {
  Reported: "Reported, not verified",
  Verified: "Verified",
  Resolved: "Resolved",
};

export function getHazards(area: Area, filters?: MapFilters) {
  const query = new URLSearchParams({
    south: String(area.south),
    west: String(area.west),
    north: String(area.north),
    east: String(area.east),
  });
  for (const [name, value] of Object.entries(filters ?? {})) {
    if (value) query.set(name, value);
  }
  return request<HazardPage>("GET", `/api/hazards?${query}`);
}

export const getSameHazards = (
  { latitude, longitude }: { latitude: number; longitude: number },
  categoryId: number
) =>
  request<SameHazard[]>(
    "GET",
    `/api/hazards/same?latitude=${latitude}&longitude=${longitude}&categoryId=${categoryId}`
  );

export const confirmHazard = (id: string, stillThere: boolean) =>
  request<{ stillThere: number; gone: number; mayBeFixed: boolean }>(
    "POST",
    `/api/hazards/${encodeURIComponent(id)}/confirmation`,
    { stillThere }
  );

export type Condition =
  | "Clear"
  | "Cloudy"
  | "Fog"
  | "Drizzle"
  | "Rain"
  | "HeavyRain"
  | "Thunderstorm"
  | "Snow";

export type Weather = {
  updatedAt: string;
  condition: Condition;
  isDay: boolean;
  temperatureC: number;
  feelsLikeC: number;
  rainMm: number;
  windKmh: number;
  gustsKmh: number;
  visibilityKm: number | null;
  humidity: number;
  cloudCover: number;
  windFromDegrees: number;
  uvIndex: number | null;
  driving: { level: "NoWarning" | "Care" | "Danger"; reasons: string[] };
  days: {
    date: string;
    condition: Condition;
    highC: number;
    lowC: number;
    rainMm: number;
    rainChance: number | null;
    gustsKmh: number;
    sunrise: string;
    sunset: string;
  }[];
  hours: {
    time: string;
    condition: Condition;
    temperatureC: number;
    feelsLikeC: number;
    rainChance: number | null;
    rainMm: number;
    windKmh: number;
    gustsKmh: number;
    visibilityKm: number | null;
    humidity: number;
  }[];
};

export const getWeather = (
  latitude: number,
  longitude: number
): Promise<ApiResult<Weather>> =>
  request("GET", `/api/weather?latitude=${latitude}&longitude=${longitude}`);
