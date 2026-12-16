import type { MapHazard } from "./map";

type Point = { latitude: number; longitude: number };

/** Everything in metres and degrees. 0 degrees is north, 90 is east. */
export type Ahead = { hazard: MapHazard; metres: number };

/** A planned route: [latitude, longitude] and the metres from the start */
export type Route = { points: [number, number][]; metres: number[] };

/** Further away than this, a pin belongs to another road */
const ROUTE_WIDTH = 60;
/** Further away than this, the driver has left the planned route */
const OFF_ROUTE = 80;
/** The direction lags behind in sharp corners, so only a clear U-turn counts */
const WRONG_WAY = 135;
/** Without a route, look straight ahead and this far to each side */
const HALF_ANGLE = 35;
const MIN_WIDTH = 40;

/** East and north from a to b */
function offset(a: Point, b: Point) {
  const metres = 111_195;
  return {
    east:
      (b.longitude - a.longitude) * metres * Math.cos((a.latitude * Math.PI) / 180),
    north: (b.latitude - a.latitude) * metres,
  };
}

export function metresBetween(a: Point, b: Point) {
  const { east, north } = offset(a, b);
  return Math.hypot(east, north);
}

export function headingTo(a: Point, b: Point) {
  const { east, north } = offset(a, b);
  return bearing(east, north);
}

/** From 0 for the same direction to 180 for the opposite one */
export const angleBetween = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

export function measureRoute(points: [number, number][]): Route {
  const metres = [0];
  for (let i = 1; i < points.length; i++) {
    metres.push(metres[i - 1] + metresBetween(toPoint(points[i - 1]), toPoint(points[i])));
  }
  return { points, metres };
}

const toPoint = ([latitude, longitude]: [number, number]): Point => ({ latitude, longitude });

const bearing = (east: number, north: number) =>
  ((Math.atan2(east, north) * 180) / Math.PI + 360) % 360;

export type Spot = Point & {
  /** Metres from the route */
  away: number;
  /** Metres from the start of the route */
  at: number;
  heading: number;
  /** The point of the route before this spot */
  index: number;
};

/** The closest spot on the route, or on the part of it between two distances. */
export function nearestOnRoute(
  { points, metres }: Route,
  point: Point,
  from = -Infinity,
  to = Infinity
): Spot {
  let best: Spot = { ...point, away: Infinity, at: 0, heading: 0, index: 0 };
  for (let i = 1; i < points.length; i++) {
    if (metres[i] < from || metres[i - 1] > to) continue;
    const a = offset(point, toPoint(points[i - 1]));
    const b = offset(point, toPoint(points[i]));
    const east = b.east - a.east;
    const north = b.north - a.north;
    const length = east * east + north * north;
    if (length === 0) continue;

    const part = Math.min(1, Math.max(0, -(a.east * east + a.north * north) / length));
    const away = Math.hypot(a.east + part * east, a.north + part * north);
    if (away < best.away) {
      best = {
        away,
        at: metres[i - 1] + part * (metres[i] - metres[i - 1]),
        heading: bearing(east, north),
        latitude: points[i - 1][0] + part * (points[i][0] - points[i - 1][0]),
        longitude: points[i - 1][1] + part * (points[i][1] - points[i - 1][1]),
        index: i - 1,
      };
    }
  }
  return best;
}

/** The position this many metres after the start */
export function pointAt({ points, metres }: Route, at: number) {
  const i = Math.max(1, metres.findIndex((value, index) => index > 0 && value >= at));
  const length = metres[i] - metres[i - 1];
  const part = length > 0 ? Math.min(1, (at - metres[i - 1]) / length) : 0;
  const a = toPoint(points[i - 1]);
  const b = toPoint(points[i]);
  return {
    latitude: a.latitude + part * (b.latitude - a.latitude),
    longitude: a.longitude + part * (b.longitude - a.longitude),
    heading: headingTo(a, b),
  };
}

/** About 25 seconds of driving, but never less than 400 m. Speed in metres a second. */
export const warningDistance = (speed: number) =>
  Math.min(1000, Math.max(400, speed * 25));

/**
 * Hazards in front of the driver, nearest first. On a planned route the distance
 * follows the road. Anywhere else the app doesn't know the next turn, so it looks
 * straight ahead.
 */
export function findAhead(
  hazards: MapHazard[],
  me: Point,
  heading: number | null,
  within: number,
  route: Route | null,
  /** Where `me` is on the route, if that is known already */
  here: Spot | null = route && nearestOnRoute(route, me)
): Ahead[] {
  const onRoute =
    here !== null &&
    here.away <= OFF_ROUTE &&
    (heading === null || angleBetween(heading, here.heading) <= WRONG_WAY);

  const found: Ahead[] = [];
  for (const hazard of hazards) {
    const direct = metresBetween(me, hazard);
    if (hazard.stage === "Resolved" || direct > within) continue;

    if (route && here && onRoute) {
      const spot = nearestOnRoute(route, hazard);
      const metres = spot.at - here.at;
      if (spot.away <= ROUTE_WIDTH && metres > 0 && metres <= within) {
        found.push({ hazard, metres });
      }
    } else if (heading !== null) {
      const angle = angleBetween(heading, headingTo(me, hazard));
      const aside = direct * Math.sin((angle * Math.PI) / 180);
      if (angle < 90 && (angle <= HALF_ANGLE || aside <= MIN_WIDTH)) {
        found.push({ hazard, metres: direct });
      }
    }
  }
  return found.sort((a, b) => a.metres - b.metres);
}

/** Rounded, because the pin and the GPS are never exact */
export const roundMetres = (metres: number) =>
  metres >= 100 ? Math.round(metres / 50) * 50 : Math.max(10, Math.round(metres / 10) * 10);

/** For example "Verified pothole in 400 m" */
export function describe({ hazard, metres }: Ahead, spoken = false) {
  const unit = spoken ? "metres" : "m";
  const name = hazard.category.toLowerCase();
  return `${hazard.stage} ${name} in ${roundMetres(metres)} ${unit}${
    spoken && hazard.stage === "Reported" ? ", not verified" : ""
  }`;
}
