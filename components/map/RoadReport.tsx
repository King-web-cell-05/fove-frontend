"use client";

import { useCallback } from "react";
import { Loading } from "@/components/dashboard/Notices";
import type { Position } from "@/components/reports/HazardMap";
import { getHazards, SEVERITY_PIN, STAGE_LABELS, type MapHazard } from "@/lib/map";
import { distanceKm, formatDistance } from "@/lib/places";
import { formatDate, SEVERITIES } from "@/lib/reports";
import { useLoad } from "@/lib/useLoad";

export const RADIUS_KM = 5;

/** Open hazards within 5 km, nearest first. */
export function useNearbyHazards({ latitude, longitude }: Position) {
  const load = useCallback(async () => {
    const north = RADIUS_KM / 111.2;
    const east = north / Math.cos((latitude * Math.PI) / 180);
    const res = await getHazards({
      south: latitude - north,
      north: latitude + north,
      west: longitude - east,
      east: longitude + east,
    });
    if (!res.ok) return res;

    const here = { latitude, longitude };
    return {
      ok: true as const,
      data: res.data.hazards
        .map((hazard) => ({ ...hazard, km: distanceKm(here, hazard) }))
        .filter(({ km }) => km <= RADIUS_KM)
        .sort((a, b) => a.km - b.km),
    };
  }, [latitude, longitude]);

  return useLoad(load);
}

type Props = {
  nearby: ReturnType<typeof useNearbyHazards>;
  /** Left out of the list, because its details are already on screen */
  currentId?: string;
  onSelect?: (hazard: MapHazard) => void;
};

export default function RoadReport({ nearby, currentId, onSelect }: Props) {
  const { data: hazards, error, retry } = nearby;

  if (error) {
    return (
      <p role="alert" className="text-[14px] text-body">
        {error.message}{" "}
        <button
          type="button"
          onClick={retry}
          className="font-semibold text-brand underline underline-offset-4"
        >
          Try again
        </button>
      </p>
    );
  }
  if (!hazards) return <Loading label="Loading the road report…" />;
  if (hazards.length === 0) {
    return (
      <p className="text-[14px] text-body">
        No open hazards reported within {RADIUS_KM} km. That doesn&apos;t mean the
        roads are safe.
      </p>
    );
  }

  const verified = hazards.filter(({ stage }) => stage === "Verified").length;
  const others = hazards.filter(({ id }) => id !== currentId).slice(0, 6);

  return (
    <div>
      <p className="text-[14px] text-body">
        <span className="font-semibold text-ink">
          {hazards.length} open {hazards.length === 1 ? "hazard" : "hazards"}
        </span>{" "}
        within {RADIUS_KM} km, {verified} verified.
      </p>

      <dl className="mt-3 grid grid-cols-4 gap-2">
        {SEVERITIES.map(({ value }) => (
          <div key={value} className="rounded-lg bg-mist px-2.5 py-2">
            <dt className="flex items-center gap-1.5 text-[12px] text-body">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ background: SEVERITY_PIN[value].color }}
              />
              {value}
            </dt>
            <dd className="text-[18px] font-semibold">
              {hazards.filter(({ severity }) => severity === value).length}
            </dd>
          </div>
        ))}
      </dl>

      {others.length > 0 && (
        <ul className="mt-3 divide-y divide-line">
          {others.map((hazard) => {
            const content = (
              <>
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ background: SEVERITY_PIN[hazard.severity].color }}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-semibold">
                    {hazard.category}
                    {hazard.roadName && `, ${hazard.roadName}`}
                  </span>
                  <span className="block text-[13px] text-muted">
                    {hazard.severity}. {STAGE_LABELS[hazard.stage]}.{" "}
                    {hazard.reportCount > 1 && `${hazard.reportCount} reports. `}
                    {formatDate(hazard.reportedAt)}
                  </span>
                </span>
                <span className="shrink-0 text-[13px] font-semibold text-body">
                  {formatDistance(hazard.km)}
                </span>
              </>
            );
            return (
              <li key={hazard.id}>
                {onSelect ? (
                  <button
                    type="button"
                    onClick={() => onSelect(hazard)}
                    className="flex w-full items-start gap-3 py-2.5 text-left hover:bg-mist"
                  >
                    {content}
                  </button>
                ) : (
                  <div className="flex items-start gap-3 py-2.5">{content}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
