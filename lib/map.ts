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
};

export type MapView = {
  south: number;
  west: number;
  north: number;
  east: number;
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

export function getHazards(view: MapView, filters: MapFilters) {
  const query = new URLSearchParams({
    south: String(view.south),
    west: String(view.west),
    north: String(view.north),
    east: String(view.east),
  });
  for (const [name, value] of Object.entries(filters)) {
    if (value) query.set(name, value);
  }
  return request<HazardPage>("GET", `/api/hazards?${query}`);
}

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
  hours: {
    time: string;
    condition: Condition;
    temperatureC: number;
    rainChance: number | null;
  }[];
};

export const getWeather = (
  latitude: number,
  longitude: number
): Promise<ApiResult<Weather>> =>
  request("GET", `/api/weather?latitude=${latitude}&longitude=${longitude}`);
