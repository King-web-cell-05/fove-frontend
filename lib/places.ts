import { request } from "./api";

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

export const searchPlaces = (text: string) =>
  request<Place[]>("GET", `/api/places/search?q=${encodeURIComponent(text)}`);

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
