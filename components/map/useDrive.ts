"use client";

import { useEffect, useRef, useState } from "react";
import {
  describe,
  findAhead,
  headingTo,
  measureRoute,
  metresBetween,
  warningDistance,
  type Ahead,
} from "@/lib/drive";
import { getHazards, type MapHazard } from "@/lib/map";

type Me = { latitude: number; longitude: number; accuracy: number };

export type Drive = {
  me: Me | null;
  hazards: MapHazard[];
  /** Nearest first, only what is close enough to warn about */
  ahead: Ahead[];
  /** Why there are no warnings right now, or null when they work */
  paused: string | null;
  /** The last warning, in words */
  announced: string | null;
};

const START: Drive = {
  me: null,
  hazards: [],
  ahead: [],
  paused: "Finding your position…",
  announced: null,
};

/** A position less exact than this can't tell which road you are on */
const TOO_ROUGH = 100;
/** Without a new position for this long, warnings would be wrong */
const LOST_AFTER = 12_000;
/** Hazards are loaded this far around the driver, and again after half the way */
const AREA_KM = 6;
/** Retry or refresh at least this often */
const REFRESH_AFTER = 120_000;
const RETRY_AFTER = 10_000;
/** Driving back the same way later gives the warning again */
const WARN_AGAIN_AFTER = 600_000;
/** This close counts as driving past it */
const PASSED = 50;

export function say(text: string) {
  if (!("speechSynthesis" in window)) return;
  // An old warning is useless once there is a new one
  window.speechSynthesis.cancel();
  const words = new SpeechSynthesisUtterance(text);
  words.lang = "en-NG";
  window.speechSynthesis.speak(words);
}

function areaAround({ latitude, longitude }: Me) {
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

/**
 * Watches the position while `driving` and finds hazards ahead. `onPassed` gets
 * each hazard that the user drove past. `onRefused` is called when the browser
 * does not give the position.
 */
export function useDrive(
  driving: boolean,
  line: [number, number][] | null,
  voice: boolean,
  onPassed: (hazard: MapHazard) => void,
  onRefused: () => void
) {
  const [drive, setDrive] = useState(START);
  const latest = useRef({ voice, onPassed, onRefused });

  useEffect(() => {
    latest.current = { voice, onPassed, onRefused };
  });

  useEffect(() => {
    if (!driving) return;

    const route = line && line.length > 1 ? measureRoute(line) : null;
    const warned = new Map<string, number>();
    let hazards: MapHazard[] = [];
    let loadedAt: Me | null = null;
    let loadedWhen = 0;
    let askedWhen = 0;
    let loading = false;
    let current = true;
    let heading: number | null = null;
    let from: Me | null = null;
    let lastFix = Date.now();

    async function load(me: Me) {
      const now = Date.now();
      const far = !loadedAt || metresBetween(loadedAt, me) > (AREA_KM * 1000) / 2;
      if (loading || now - askedWhen < RETRY_AFTER) return;
      if (!far && now - loadedWhen < REFRESH_AFTER) return;

      loading = true;
      askedWhen = now;
      const res = await getHazards(areaAround(me));
      loading = false;
      if (!current || !res.ok) return;
      hazards = res.data.hazards;
      loadedAt = me;
      loadedWhen = now;
      setDrive((old) => ({ ...old, hazards }));
    }

    function onFix({ coords }: GeolocationPosition) {
      lastFix = Date.now();
      const me = {
        latitude: coords.latitude,
        longitude: coords.longitude,
        accuracy: coords.accuracy,
      };
      if (me.accuracy > TOO_ROUGH) {
        setDrive((old) => ({
          ...old,
          me,
          ahead: [],
          paused: "Your GPS signal is weak. Warnings are paused.",
        }));
        return;
      }
      load(me);

      const speed = coords.speed ?? 0;
      if (coords.heading !== null && !Number.isNaN(coords.heading) && speed > 1.5) {
        heading = coords.heading;
        from = me;
      } else if (!from) {
        from = me;
      } else if (metresBetween(from, me) > Math.max(15, me.accuracy)) {
        // Some devices give no direction, so use the way we came
        heading = headingTo(from, me);
        from = me;
      }

      for (const hazard of hazards) {
        if (hazard.stage !== "Resolved" && metresBetween(me, hazard) <= PASSED) {
          latest.current.onPassed(hazard);
        }
      }

      const ready = loadedAt !== null && metresBetween(loadedAt, me) < AREA_KM * 900;
      const ahead = ready
        ? findAhead(hazards, me, heading, warningDistance(speed), route)
        : [];

      const now = Date.now();
      const fresh = ahead.find(
        ({ hazard }) => now - (warned.get(hazard.id) ?? -Infinity) > WARN_AGAIN_AFTER
      );
      if (fresh) {
        warned.set(fresh.hazard.id, now);
        if (latest.current.voice) say(describe(fresh, true));
        // Not on iPhones, and only an extra
        navigator.vibrate?.(200);
      }

      setDrive((old) => ({
        me,
        hazards,
        ahead,
        paused: ready ? null : "Loading hazards. Warnings are not ready yet.",
        announced: fresh ? describe(fresh) : old.announced,
      }));
    }

    const watch = navigator.geolocation.watchPosition(
      onFix,
      (error) => {
        if (error.code === error.PERMISSION_DENIED) latest.current.onRefused();
      },
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 15_000 }
    );

    const check = setInterval(() => {
      if (Date.now() - lastFix < LOST_AFTER) return;
      setDrive((old) => ({
        ...old,
        ahead: [],
        paused: "No GPS signal. Warnings are paused.",
      }));
    }, 2000);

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
      navigator.geolocation.clearWatch(watch);
      clearInterval(check);
      document.removeEventListener("visibilitychange", keepScreenOn);
      lock?.release();
      window.speechSynthesis?.cancel();
      setDrive(START);
    };
  }, [driving, line]);

  return drive;
}
