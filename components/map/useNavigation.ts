"use client";

import { useEffect, useRef, useState } from "react";
import {
  angleBetween,
  describe,
  findAhead,
  headingTo,
  metresBetween,
  warningDistance,
  type Ahead,
} from "@/lib/drive";
import { getHazards, type MapHazard } from "@/lib/map";
import {
  addFix,
  findOnRoute,
  makePlan,
  makePreview,
  minutesLeft,
  newStats,
  nextTurn,
  paceOf,
  turnToSay,
  type Fix,
  type Plan,
  type Stats,
  type Turn,
} from "@/lib/navigation";
import { planTrip, type Trip, type TripMode, type TripPoint } from "@/lib/trips";

/** What to do. Without a trip, the app only follows and warns. */
export type Journey = {
  trip: Trip | null;
  to: TripPoint | null;
  /** Shows the trip without moving, at a higher speed */
  preview: boolean;
};

export type Live = {
  /** Where to draw the arrow. On the road itself when the GPS is close to it. */
  me: { latitude: number; longitude: number; heading: number | null; every: number } | null;
  /** Metres a second */
  speed: number;
  hazards: MapHazard[];
  /** Nearest first, only what is close enough to warn about */
  ahead: Ahead[];
  /** The route being followed. It changes after a wrong turn. */
  trip: Trip | null;
  line: [number, number][] | null;
  /** How far along the route, in metres. Null when not on it. */
  at: number | null;
  /** The last point of `line` that was passed */
  index: number;
  turn: Turn | null;
  metresLeft: number | null;
  minutesLeft: number | null;
  /** Minutes later than planned at the start. Negative is earlier. */
  delay: number | null;
  /** Milliseconds, see Fix */
  now: number;
  stats: Stats;
  rerouting: "asking" | "failed" | null;
  /** Why there are no warnings right now, or null when they work */
  paused: string | null;
  /** The last thing that was spoken, in words */
  announced: string | null;
};

const start = (trip: Trip | null): Live => ({
  me: null,
  speed: 0,
  hazards: trip?.hazards.map(({ hazard }) => hazard) ?? [],
  ahead: [],
  trip,
  line: null,
  at: null,
  index: 0,
  turn: null,
  metresLeft: null,
  minutesLeft: null,
  delay: null,
  now: 0,
  stats: newStats(0),
  rerouting: null,
  paused: "Finding your position…",
  announced: null,
});

/** A position less exact than this can't tell which road you are on */
const TOO_ROUGH = 100;
/** Without a new position for this long, guidance would be wrong */
const LOST_AFTER = 12_000;
/** Hazards are loaded this far around the traveller, and again after half the way */
const AREA_KM = 6;
const REFRESH_AFTER = 120_000;
const RETRY_AFTER = 10_000;
/** Coming back the same way later gives the warning again */
const WARN_AGAIN_AFTER = 600_000;
/** This close counts as passing it */
const PASSED = 50;
/** Draws the arrow on the road instead of beside it */
const SNAP = 35;
const OFF_ROUTE = 60;
/** One bad position is not a wrong turn */
const REROUTE_AFTER = 5_000;
/** The route service is shared and free, so don't ask it all the time */
const REROUTE_EVERY = 20_000;
/** Asking again from the same spot gives the same answer */
const REROUTE_MOVED = 100;
const ARRIVED = 35;
const PREVIEW_TICK = 500;

export function say(text: string) {
  if (!("speechSynthesis" in window)) return;
  // Let a sentence finish, but don't let old ones queue up behind it
  if (window.speechSynthesis.pending) window.speechSynthesis.cancel();
  const words = new SpeechSynthesisUtterance(text);
  words.lang = "en-NG";
  window.speechSynthesis.speak(words);
}

export const hush = () => {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
};

function areaAround({ latitude, longitude }: Fix) {
  const north = AREA_KM / 111.2;
  const east = north / Math.cos((latitude * Math.PI) / 180);
  // Rounded to about 1 km, so our server never gets the exact position
  const round = (value: number) => Number(value.toFixed(2));
  return {
    south: round(latitude - north),
    north: round(latitude + north),
    west: round(longitude - east),
    east: round(longitude + east),
  };
}

type Events = {
  voice: boolean;
  onPassed: (hazard: MapHazard) => void;
  /** The browser does not give the position */
  onRefused: () => void;
  onArrived: (live: Live) => void;
};

/** Follows a journey while one is given. It must keep the same identity. */
export function useNavigation(journey: Journey | null, events: Events) {
  const [live, setLive] = useState<Live>(() => start(null));
  const latest = useRef(events);

  useEffect(() => {
    latest.current = events;
  });

  useEffect(() => {
    if (!journey) return;

    const { to, preview } = journey;
    const mode: TripMode = journey.trip?.mode ?? "Car";
    const slow = mode === "Walk" || mode === "Bicycle";
    let state = start(journey.trip);
    let plan: Plan | null = null;
    /** When and where the current route was started, to learn the real pace */
    let base: { time: number; at: number } | null = null;
    /** When we would arrive according to the first route */
    let promised: number | null = null;
    let lastAt: number | null = null;
    let heading: number | null = null;
    let from: Fix | null = null;
    let onRouteTime: number | null = null;
    let askedRoute = -Infinity;
    let askedFrom: Fix | null = null;
    let said = new Set<string>();
    const warned = new Map<string, number>();
    let loadedAt: Fix | null = null;
    let loadedWhen = 0;
    let askedWhen = 0;
    let loading = false;
    let lastFix = Date.now();
    let current = true;

    function update(change: Partial<Live>) {
      if (!current) return;
      state = { ...state, ...change };
      setLive(state);
    }

    function follow(trip: Trip) {
      plan = makePlan(trip);
      base = null;
      lastAt = null;
      said = new Set();
      update({
        trip,
        line: plan.route.points,
        at: null,
        index: 0,
        turn: null,
        rerouting: null,
        hazards: merge(trip.hazards.map(({ hazard }) => hazard), state.hazards),
      });
    }

    async function loadHazards(fix: Fix) {
      const now = Date.now();
      const far = !loadedAt || metresBetween(loadedAt, fix) > (AREA_KM * 1000) / 2;
      if (loading || now - askedWhen < RETRY_AFTER) return;
      if (!far && now - loadedWhen < REFRESH_AFTER) return;

      loading = true;
      askedWhen = now;
      const res = await getHazards(areaAround(fix));
      loading = false;
      if (!current || !res.ok) return;
      loadedAt = fix;
      loadedWhen = now;
      update({
        hazards: merge(
          res.data.hazards,
          state.trip?.hazards.map(({ hazard }) => hazard) ?? []
        ),
      });
    }

    async function findNewRoute(fix: Fix) {
      if (!to) return;
      askedRoute = Date.now();
      askedFrom = fix;
      update({ rerouting: "asking" });
      const { latitude, longitude } = fix;
      const res = await planTrip({ name: "", latitude, longitude }, to, mode);
      if (!current) return;
      if (res.ok) follow(res.data);
      else update({ rerouting: "failed" });
    }

    function onFix(fix: Fix) {
      lastFix = Date.now();
      if (fix.accuracy > TOO_ROUGH) {
        update({
          ahead: [],
          turn: null,
          speed: 0,
          paused: "Your GPS signal is weak. Guidance is paused.",
        });
        return;
      }
      loadHazards(fix);

      if (fix.heading !== null && fix.speed > 1) {
        heading = fix.heading;
        from = fix;
      } else if (!from) {
        from = fix;
      } else if (metresBetween(from, fix) > Math.max(15, fix.accuracy)) {
        // Some devices give no direction, so use the way we came
        heading = headingTo(from, fix);
        from = fix;
      }

      const stats = addFix(
        state.stats.startedAt ? state.stats : newStats(fix.time),
        fix
      );
      const next: Partial<Live> = {
        now: fix.time,
        stats,
        speed: fix.speed,
        me: {
          latitude: fix.latitude,
          longitude: fix.longitude,
          heading,
          every: preview ? PREVIEW_TICK : 1000,
        },
        paused: null,
      };
      let words: string | null = null;
      let arrived = false;

      const spot = plan && findOnRoute(plan, fix, lastAt);
      const onRoute = spot !== null && spot.away <= Math.max(OFF_ROUTE, fix.accuracy * 1.5);
      if (plan && spot && onRoute) {
        lastAt = spot.at;
        onRouteTime = fix.time;
        base ??= { time: fix.time, at: spot.at };

        const planned = minutesLeft(plan, spot.at);
        const left =
          planned *
          paceOf((fix.time - base.time) / 60_000, minutesLeft(plan, base.at) - planned);
        promised ??= fix.time + left * 60_000;

        const turn = nextTurn(plan, spot.at);
        const sameWay = heading === null || angleBetween(heading, spot.heading) <= 60;
        if (turn) words = turnToSay(turn, fix.speed, mode, said);
        arrived = plan.metres - spot.at <= ARRIVED;

        Object.assign(next, {
          at: spot.at,
          index: spot.index,
          turn,
          metresLeft: plan.metres - spot.at,
          minutesLeft: left,
          delay: (fix.time + left * 60_000 - promised) / 60_000,
          rerouting: null,
        });
        if (spot.away <= SNAP && sameWay) {
          next.me = {
            latitude: spot.latitude,
            longitude: spot.longitude,
            heading: spot.heading,
            every: preview ? PREVIEW_TICK : 1000,
          };
        }
      } else if (plan) {
        Object.assign(next, { at: null, turn: null });
        onRouteTime ??= fix.time;
        const wait = Date.now() - askedRoute < REROUTE_EVERY;
        // The first time, the trip may have been planned from another place
        const needed = askedFrom
          ? fix.time - onRouteTime > REROUTE_AFTER &&
            (state.rerouting === "failed" || metresBetween(askedFrom, fix) > REROUTE_MOVED)
          : lastAt === null || fix.time - onRouteTime > REROUTE_AFTER;
        if (needed && !wait) {
          findNewRoute(fix);
          next.rerouting = "asking";
        }
      }

      if (to && metresBetween(fix, to) <= ARRIVED) arrived = true;

      for (const hazard of state.hazards) {
        if (hazard.stage !== "Resolved" && metresBetween(fix, hazard) <= PASSED) {
          latest.current.onPassed(hazard);
        }
      }

      const ready =
        onRoute || (loadedAt !== null && metresBetween(loadedAt, fix) < AREA_KM * 900);
      if (!ready) next.paused = "Loading hazards. Warnings are not ready yet.";
      const within = slow ? 120 : warningDistance(fix.speed);
      next.ahead = ready
        ? findAhead(state.hazards, fix, heading, within, plan?.route ?? null, spot)
        : [];
      const fresh = next.ahead.find(
        ({ hazard }) => fix.time - (warned.get(hazard.id) ?? -Infinity) > WARN_AGAIN_AFTER
      );
      if (fresh) {
        warned.set(fresh.hazard.id, fix.time);
        // Danger first. The turn is still on the screen.
        words = describe(fresh, true);
        // Not on iPhones, and only an extra
        if (!preview) navigator.vibrate?.(200);
      }

      if (arrived) words = "You have arrived.";
      if (words) {
        next.announced = words;
        if (latest.current.voice && !preview) say(words);
      }
      update(next);
      if (arrived) latest.current.onArrived(state);
    }

    // After this effect, because React does not allow a new state inside it
    const begin = setTimeout(() => {
      if (journey.trip) follow(journey.trip);
      else update({});
    });

    let stopFixes = () => {};
    if (preview && journey.trip) {
      const step = makePreview(makePlan(journey.trip), PREVIEW_TICK);
      const timer = setInterval(() => onFix(step()), PREVIEW_TICK);
      stopFixes = () => clearInterval(timer);
    } else {
      let before: Fix | null = null;
      const watch = navigator.geolocation.watchPosition(
        ({ coords, timestamp }) => {
          const { latitude, longitude, accuracy } = coords;
          const time = timestamp || Date.now();
          const seconds = before ? (time - before.time) / 1000 : 0;
          // Laptops and some phones don't measure the speed
          const guess =
            before && seconds > 0 ? metresBetween(before, { latitude, longitude }) / seconds : 0;
          const known = coords.heading !== null && !Number.isNaN(coords.heading);
          const fix = {
            latitude,
            longitude,
            accuracy,
            time,
            speed: coords.speed ?? guess,
            heading: known ? coords.heading : null,
          };
          before = fix;
          onFix(fix);
        },
        (error) => {
          if (error.code === error.PERMISSION_DENIED) latest.current.onRefused();
        },
        { enableHighAccuracy: true, maximumAge: 1000, timeout: 15_000 }
      );
      const check = setInterval(() => {
        if (Date.now() - lastFix < LOST_AFTER) return;
        update({
          ahead: [],
          turn: null,
          speed: 0,
          paused: "No GPS signal. Guidance is paused.",
        });
      }, 2000);
      stopFixes = () => {
        navigator.geolocation.clearWatch(watch);
        clearInterval(check);
      };
    }

    // Keeps the screen on. Phones stop the GPS of a page when the screen is off.
    let lock: WakeLockSentinel | null = null;
    async function keepScreenOn() {
      if (document.visibilityState !== "visible") return;
      try {
        const next = await navigator.wakeLock?.request("screen");
        if (current) lock = next ?? null;
        else next?.release();
      } catch {
        /* Not allowed, for example when the battery is low */
      }
    }
    keepScreenOn();
    document.addEventListener("visibilitychange", keepScreenOn);

    return () => {
      current = false;
      clearTimeout(begin);
      stopFixes();
      document.removeEventListener("visibilitychange", keepScreenOn);
      lock?.release();
      setLive(start(null));
    };
  }, [journey]);

  return live;
}

/** Both lists without doubles. The first one wins, so give the newest first. */
function merge(first: MapHazard[], second: MapHazard[]) {
  const ids = new Set(first.map(({ id }) => id));
  return [...first, ...second.filter(({ id }) => !ids.has(id))];
}
