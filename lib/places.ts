import { request, type ApiResult } from "./api";
import { searchFromHere } from "./photon";

export type Place = {
  name: string;
  /** Where it is, for example "Ikeja, Lagos" */
  detail: string;
  latitude: number;
  longitude: number;
};

export type PlacePhoto = {
  title: string;
  articleUrl: string;
  imageUrl: string;
  sourceUrl: string;
  author: string;
  license: string;
  licenseUrl: string | null;
  latitude: number;
  longitude: number;
};

export type NamedPhoto = Omit<PlacePhoto, "articleUrl" | "latitude" | "longitude">;

type Point = { latitude: number; longitude: number };

const at = ({ latitude, longitude }: Point) =>
  `latitude=${latitude}&longitude=${longitude}`;

/** How long to wait for our server before asking the place service from this device */
const SERVER_PATIENCE = 5000;
/** How long to leave our server alone after it could not search */
const SERVER_REST = 10 * 60_000;
let serverRestsUntil = 0;

/**
 * Our server asks first, which keeps the user's internet address private. The place
 * service sometimes refuses busy servers, and then this device asks it instead.
 */
export async function searchPlaces(text: string): Promise<ApiResult<Place[]>> {
  let problem: ApiResult<Place[]> | null = null;

  if (Date.now() >= serverRestsUntil) {
    const answer = await Promise.race([
      request<Place[]>("GET", `/api/places/search?q=${encodeURIComponent(text)}`),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), SERVER_PATIENCE)),
    ]);
    // Below 500 our server did its work, also when it refused the question
    if (answer && (answer.ok || (answer.status >= 400 && answer.status < 500))) return answer;
    problem = answer;
  }

  const places = await searchFromHere(text);
  if (places) {
    // A server that is only slow to wake up gets another chance right away
    if (problem) serverRestsUntil = Date.now() + SERVER_REST;
    return { ok: true, data: places };
  }

  serverRestsUntil = 0;
  return (
    problem ?? {
      ok: false,
      status: 0,
      message: "Place search is not available right now. Please try again shortly.",
    }
  );
}

export const getPlaceName = (point: Point) =>
  request<{ name: string | null; detail: string | null }>(
    "GET",
    `/api/places/name?${at(point)}`
  );

export const getPlacePhotos = (point: Point) =>
  request<PlacePhoto[]>("GET", `/api/places/photos?${at(point)}`);

/** Photos of a road or place itself, matched by its name. */
export const getNamedPhotos = (name: string, point: Point) =>
  request<NamedPhoto[]>(
    "GET",
    `/api/places/photos/named?name=${encodeURIComponent(name.slice(0, 100))}&${at(point)}`
  );

/** Google only sees the spot if the user opens the link. */
export const streetViewUrl = ({ latitude, longitude }: Point) =>
  `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${latitude},${longitude}`;

/** Straight-line distance, so the road is usually longer. */
export function distanceKm(a: Point, b: Point) {
  const rad = Math.PI / 180;
  const x =
    (b.longitude - a.longitude) *
    rad *
    Math.cos(((a.latitude + b.latitude) / 2) * rad);
  const y = (b.latitude - a.latitude) * rad;
  return Math.hypot(x, y) * 6371;
}

export const formatDistance = (km: number) =>
  km < 1 ? `${Math.max(10, Math.round(km * 100) * 10)} m` : `${km.toFixed(1)} km`;

/** The part after # stays in the browser and is not sent to any server. */
export const toHash = ({ latitude, longitude }: Point) =>
  `#${latitude.toFixed(6)},${longitude.toFixed(6)}`;

/** Reads a position that `toHash` put in the page address. */
export function readHash(): Point | null {
  const match = /^#(-?\d+\.\d+),(-?\d+\.\d+)$/.exec(window.location.hash);
  return match ? { latitude: Number(match[1]), longitude: Number(match[2]) } : null;
}
