"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, LocateFixed } from "lucide-react";
import RoadReport, { useNearbyHazards } from "@/components/map/RoadReport";
import {
  DrivingAdvice,
  useWeather,
  WeatherCredit,
  WeatherGate,
  WeatherNow,
} from "@/components/map/WeatherSummary";
import type { Position } from "@/components/reports/HazardMap";
import { findMe } from "@/lib/location";
import { toHash } from "@/lib/places";
import { REPORT_AREA } from "@/lib/reports";

export default function NearYou() {
  const [position, setPosition] = useState<Position | null>(null);
  const [locating, setLocating] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function locate() {
    setLocating(true);
    setProblem(null);
    const found = await findMe();
    setLocating(false);

    if (!found.ok) {
      setProblem(found.message);
      return;
    }
    const { latitude, longitude } = found.position;
    if (
      latitude < REPORT_AREA.south ||
      latitude > REPORT_AREA.north ||
      longitude < REPORT_AREA.west ||
      longitude > REPORT_AREA.east
    ) {
      setProblem("You seem to be outside Nigeria, where FOVE works for now.");
      return;
    }
    setPosition(found.position);
  }

  // Don't ask again if the user already allowed it. Never ask without a click.
  useEffect(() => {
    let current = true;
    navigator.permissions
      ?.query({ name: "geolocation" })
      .then(({ state }) => {
        if (current && state === "granted") locate();
      })
      .catch(() => {
        // Some browsers can't answer this. The button still works.
      });
    return () => {
      current = false;
    };
  }, []);

  return (
    <section aria-labelledby="near-heading">
      <h2 id="near-heading" className="mb-5 text-[22px]">
        Near you now
      </h2>
      {position ? (
        <Conditions position={position} />
      ) : (
        <>
          <p className="text-[15px] text-body">
            See the weather, driving advice and open hazards around you. Your
            location is not saved.
          </p>
          {problem && (
            <p role="alert" className="mt-3 text-[14px] font-medium text-[#b23d2e]">
              {problem}
            </p>
          )}
          <button
            type="button"
            onClick={locate}
            disabled={locating}
            className="btn btn-secondary mt-4 min-h-11 px-4"
          >
            {locating ? (
              <Loader2 size={16} className="animate-spin" aria-hidden="true" />
            ) : (
              <LocateFixed size={16} aria-hidden="true" />
            )}
            {locating ? "Finding you…" : "Use my location"}
          </button>
        </>
      )}
    </section>
  );
}

function Conditions({ position }: { position: Position }) {
  const weather = useWeather(position);
  const nearby = useNearbyHazards(position);

  return (
    <div className="space-y-5">
      <WeatherGate weather={weather}>
        {(data) => (
          <>
            <WeatherNow weather={data} />
            <DrivingAdvice driving={data.driving} />
          </>
        )}
      </WeatherGate>
      <RoadReport nearby={nearby} />
      <Link
        href={`/map${toHash(position)}`}
        className="inline-block text-[14px] font-semibold text-brand underline underline-offset-4"
      >
        See it on the map
      </Link>
      {weather.data && <WeatherCredit weather={weather.data} />}
    </div>
  );
}
