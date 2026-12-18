import { request } from "./api";
import type { Condition, MapHazard } from "./map";

export type TripMode = "Car" | "Bus" | "Motorcycle" | "Bicycle" | "Walk";

/** One end of a trip */
export type TripPoint = {
  name: string;
  latitude: number;
  longitude: number;
  /** How far off it may be, in metres. Only for the user's own location. */
  accuracy?: number;
};

export type TripEnds = {
  from: TripPoint | null;
  to: TripPoint | null;
  /** Goes up when something other than typing changes an end */
  version: number;
};

export type WarningLevel = "NoWarning" | "Care" | "Danger";

export type TurnKind =
  | "Start"
  | "Straight"
  | "SlightLeft"
  | "Left"
  | "SharpLeft"
  | "SlightRight"
  | "Right"
  | "SharpRight"
  | "UTurn"
  | "Roundabout"
  | "Merge"
  | "Ferry"
  | "Arrive";

export type Trip = {
  mode: TripMode;
  minutes: number;
  km: number;
  leaveAt: string;
  arriveAt: string;
  /** Encoded line, see decodeShape */
  shape: string;
  /** Each with a spot about halfway along it */
  roads: { name: string; km: number; latitude: number; longitude: number }[];
  /** `shapeIndex` is the point of the decoded shape where the step starts */
  steps: { text: string; km: number; minutes: number; shapeIndex: number; turn: TurnKind }[];
  hazards: { atKm: number; hazard: MapHazard }[];
  weather: {
    atKm: number;
    town: string | null;
    time: string;
    condition: Condition;
    temperatureC: number;
    feelsLikeC: number | null;
    rainChance: number | null;
    rainMm: number;
    windKmh: number | null;
    gustsKmh: number;
    visibilityKm: number | null;
    humidity: number | null;
    /** The hour was too far ahead, so this is for the whole day */
    wholeDay: boolean;
    level: WarningLevel;
  }[];
  weatherIncomplete: boolean;
  report: { level: WarningLevel; findings: { level: WarningLevel; text: string }[] };
};

export const MY_LOCATION = "My location";

export const planTrip = (from: TripPoint, to: TripPoint, mode: TripMode) =>
  request<Trip>(
    "POST",
    "/api/trips",
    {
      from: { latitude: from.latitude, longitude: from.longitude },
      to: { latitude: to.latitude, longitude: to.longitude },
      mode,
    },
    // Only works out a route. Nothing is saved.
    { repeatable: true }
  );

export function formatMinutes(minutes: number) {
  const total = Math.max(1, Math.round(minutes));
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours} hr` : `${hours} hr ${rest} min`;
}

/**
 * Turns the API's encoded line into [latitude, longitude] pairs.
 * https://developers.google.com/maps/documentation/utilities/polylinealgorithm
 * but with six decimals instead of five.
 */
export function decodeShape(shape: string) {
  const points: [number, number][] = [];
  let index = 0;
  let latitude = 0;
  let longitude = 0;

  function next() {
    let value = 0;
    let shift = 0;
    let part: number;
    do {
      part = shape.charCodeAt(index++) - 63;
      value |= (part & 31) << shift;
      shift += 5;
    } while (part >= 32);
    return value & 1 ? ~(value >> 1) : value >> 1;
  }

  while (index < shape.length) {
    latitude += next();
    longitude += next();
    points.push([latitude / 1e6, longitude / 1e6]);
  }
  return points;
}

/**
 * Opens the planner on the map page. `pick` lets the user choose the start there.
 * The part after # stays in the browser and is not sent to any server.
 */
export function tripToHash({ from, to }: Pick<TripEnds, "from" | "to">, pick = false) {
  const values = new URLSearchParams();
  for (const [key, point] of [["from", from], ["to", to]] as const) {
    if (!point) continue;
    values.set(key, [point.latitude, point.longitude, point.accuracy ?? 0].join());
    values.set(`${key}Name`, point.name);
  }
  if (pick) values.set("pick", "start");
  return `#${values}`;
}

/** Reads the trip that `tripToHash` put in the page address. */
export function readTripHash() {
  const values = new URLSearchParams(window.location.hash.slice(1));
  const read = (key: string): TripPoint | null => {
    const numbers = (values.get(key) ?? "").split(",").map(Number);
    if (numbers.length !== 3 || !numbers.every(Number.isFinite)) return null;
    const [latitude, longitude, accuracy] = numbers;
    return {
      name: values.get(`${key}Name`) || "Chosen place",
      latitude,
      longitude,
      accuracy: accuracy || undefined,
    };
  };
  const trip = { from: read("from"), to: read("to"), pick: values.has("pick") };
  return trip.from || trip.to || trip.pick ? trip : null;
}
