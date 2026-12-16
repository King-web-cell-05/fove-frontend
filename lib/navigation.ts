import {
  measureRoute,
  metresBetween,
  nearestOnRoute,
  pointAt,
  roundMetres,
  type Route,
} from "./drive";
import { decodeShape, type Trip, type TripMode, type TurnKind } from "./trips";

// Everything here runs on the phone. Nothing about a journey is sent or saved.

export type Fix = {
  latitude: number;
  longitude: number;
  /** In metres */
  accuracy: number;
  /** 0 is north, 90 is east. Null while standing still. */
  heading: number | null;
  /** Metres a second */
  speed: number;
  /** Milliseconds. Runs faster than the clock in a preview. */
  time: number;
};

export type Stats = {
  startedAt: number;
  last: Fix | null;
  /** The fix that the distance was last measured to */
  counted: Fix | null;
  metres: number;
  movingMs: number;
  stoppedMs: number;
  topKmh: number;
  samples: { ms: number; kmh: number }[];
};

export const toKmh = (speed: number) => speed * 3.6;

/** Slower than this is standing still, because GPS positions always wobble */
const MOVING = 0.8;
/** 250 km/h. Anything faster is a GPS mistake. */
const IMPOSSIBLE = 70;
/** A phone that was locked or in a tunnel sends nothing for a while */
const GAP = 30_000;
const SAMPLE_EVERY = 5_000;
const MAX_SAMPLES = 240;

export const newStats = (time: number): Stats => ({
  startedAt: time,
  last: null,
  counted: null,
  metres: 0,
  movingMs: 0,
  stoppedMs: 0,
  topKmh: 0,
  samples: [],
});

export function addFix(old: Stats, fix: Fix): Stats {
  const { last } = old;
  if (!last || !old.counted) return { ...old, last: fix, counted: fix };

  const ms = fix.time - last.time;
  if (ms <= 0) return old;
  const jump = (metresBetween(last, fix) / ms) * 1000;
  if (jump > IMPOSSIBLE) return { ...old, last: fix, counted: fix };

  const moving = ms > GAP ? jump > MOVING : fix.speed >= MOVING;
  const next = { ...old, last: fix };
  if (moving) next.movingMs += ms;
  else next.stoppedMs += ms;

  const metres = metresBetween(old.counted, fix);
  if (moving && metres >= Math.max(8, Math.min(fix.accuracy, 30))) {
    next.metres += metres;
    next.counted = fix;
  }

  const kmh = moving ? toKmh(fix.speed) : 0;
  if (fix.speed < IMPOSSIBLE) next.topKmh = Math.max(old.topKmh, kmh);

  const sinceStart = fix.time - old.startedAt;
  const newest = old.samples.at(-1);
  if (!newest || sinceStart - newest.ms >= SAMPLE_EVERY) {
    // On a long trip, keep every second one so that the chart stays light
    const kept =
      old.samples.length >= MAX_SAMPLES
        ? old.samples.filter((_, index) => index % 2 === 0)
        : old.samples;
    next.samples = [...kept, { ms: sinceStart, kmh }];
  }
  return next;
}

export const averageKmh = ({ metres, movingMs }: Stats) =>
  movingMs > 0 ? toKmh(metres / (movingMs / 1000)) : 0;

type Step = { text: string; turn: TurnKind; at: number; minutes: number };

export type Plan = { route: Route; metres: number; steps: Step[] };

export function makePlan(trip: Trip): Plan {
  const route = measureRoute(decodeShape(trip.shape));
  return {
    route,
    metres: route.metres[route.metres.length - 1],
    steps: trip.steps.map(({ text, turn, shapeIndex, minutes }) => ({
      text,
      turn,
      minutes,
      at: route.metres[Math.min(shapeIndex, route.metres.length - 1)],
    })),
  };
}

/** Planned minutes from here to the end, with the planned speed of each road. */
export function minutesLeft({ steps, metres }: Plan, at: number) {
  return steps.reduce((total, step, index) => {
    const end = steps[index + 1]?.at ?? metres;
    if (end <= at) return total;
    const length = end - step.at;
    const share = length > 0 ? (end - Math.max(at, step.at)) / length : 0;
    return total + step.minutes * share;
  }, 0);
}

/**
 * The planned time knows nothing about traffic, so compare it with how long the
 * trip really took until now. The five extra minutes stop one red light at the
 * start from changing the whole forecast.
 */
export function paceOf(actualMinutes: number, plannedMinutes: number) {
  const pace = (Math.max(0, actualMinutes) + 5) / (Math.max(0, plannedMinutes) + 5);
  return Math.min(2.5, Math.max(0.6, pace));
}

export type Turn = { index: number; text: string; turn: TurnKind; metres: number; then: Step | null };

export function nextTurn({ steps }: Plan, at: number): Turn | null {
  const index = steps.findIndex((step, i) => i > 0 && step.at > at + 3);
  if (index < 0) return null;
  const step = steps[index];
  const after = steps[index + 1];
  return {
    index,
    text: step.text,
    turn: step.turn,
    metres: step.at - at,
    // Two turns close together are easy to miss
    then: after && after.at - step.at <= 200 ? after : null,
  };
}

/** Speaks twice: early enough to change lanes, and again at the turn. */
export function turnToSay(
  { index, text, metres }: Turn,
  speed: number,
  mode: TripMode,
  said: Set<string>
) {
  const slow = mode === "Walk" || mode === "Bicycle";
  const near = Math.min(120, Math.max(slow ? 20 : 40, speed * 5));
  const far = Math.min(700, Math.max(slow ? 80 : 250, speed * 20));

  if (metres <= near) {
    if (said.has(`${index}-near`)) return null;
    said.add(`${index}-near`);
    return text;
  }
  if (metres > far || metres < near * 1.5 || said.has(`${index}-far`)) return null;
  said.add(`${index}-far`);
  return `In ${roundMetres(metres)} metres, ${text.charAt(0).toLowerCase()}${text.slice(1)}`;
}

/**
 * Looks near the last known spot first. Roads that cross or run beside
 * themselves would otherwise make the progress jump.
 */
export function findOnRoute({ route }: Plan, point: Fix, last: number | null) {
  if (last !== null) {
    const close = nearestOnRoute(route, point, last - 100, last + 2000);
    if (close.away <= 40) return close;
  }
  return nearestOnRoute(route, point);
}

/** Drives along the route at the planned speed, for people who sit at a desk. */
export function makePreview(plan: Plan, tickMs: number) {
  const planned = minutesLeft(plan, 0);
  // Any trip takes about two minutes to watch, but never too fast to follow
  const faster = Math.min(12, Math.max(4, (planned * 60) / 120));
  let at = 0;
  let time = Date.now();

  return (): Fix => {
    const index = plan.steps.findLastIndex((step) => step.at <= at);
    const step = plan.steps[Math.max(0, index)];
    const end = plan.steps[index + 1]?.at ?? plan.metres;
    const seconds = step.minutes * 60;
    const speed =
      seconds > 0 && end > step.at ? Math.min(40, (end - step.at) / seconds) : 8;
    at = Math.min(plan.metres, at + (speed * faster * tickMs) / 1000);
    time += faster * tickMs;
    const { latitude, longitude, heading } = pointAt(plan.route, at);
    return { latitude, longitude, heading, accuracy: 5, speed, time };
  };
}
