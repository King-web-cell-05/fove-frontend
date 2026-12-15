"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Loader2, LocateFixed, Plus } from "lucide-react";
import AppShell from "@/components/dashboard/AppShell";
import { Loading } from "@/components/dashboard/Notices";
import type { Position } from "@/components/reports/HazardMap";
import {
  getHazards,
  type HazardPage,
  type MapFilters,
  type MapHazard,
  type MapView,
} from "@/lib/map";
import type { ApiResult } from "@/lib/api";
import { findMe } from "@/lib/location";
import { readHash, type Place } from "@/lib/places";
import { useLoad } from "@/lib/useLoad";
import FilterPanel from "./FilterPanel";
import PlacePanel from "./PlacePanel";
import PlaceSearch from "./PlaceSearch";

const LiveMap = dynamic(() => import("./LiveMap"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center bg-mist">
      <Loading label="Loading the map…" />
    </div>
  ),
});

type Selected = {
  position: Position;
  hazard?: MapHazard;
  place?: { name: string; detail: string };
};

// Until the map has reported its area there is nothing to ask for
const NOT_READY: ApiResult<HazardPage | null> = { ok: true, data: null };

export default function MapHome() {
  const [view, setView] = useState<MapView | null>(null);
  const [filters, setFilters] = useState<MapFilters>({
    categoryId: "",
    severity: "",
    stage: "",
  });
  const [selected, setSelected] = useState<Selected | null>(null);
  const [me, setMe] = useState<Position | null>(null);
  const [goTo, setGoTo] = useState<Position | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationProblem, setLocationProblem] = useState<string | null>(null);

  const load = useCallback(
    async (): Promise<ApiResult<HazardPage | null>> =>
      view ? getHazards(view, filters) : NOT_READY,
    [view, filters]
  );
  const { data, error, retry } = useLoad(load);

  const onView = useCallback((next: MapView) => {
    setView(next);
    setGoTo(null);
  }, []);

  // Other pages open the map at a place with /map#6.524400,3.379200
  useEffect(() => {
    const timer = setTimeout(() => {
      const position = readHash();
      if (!position) return;
      window.history.replaceState(null, "", window.location.pathname);
      setGoTo(position);
      setSelected({ position });
    });
    return () => clearTimeout(timer);
  }, []);

  function showPlace(place: Place) {
    const position = { latitude: place.latitude, longitude: place.longitude };
    setGoTo(position);
    setSelected({ position, place });
  }

  async function locate() {
    setLocating(true);
    setLocationProblem(null);
    const found = await findMe();
    setLocating(false);

    if (!found.ok) {
      setLocationProblem(`${found.message} You can still move the map yourself.`);
      return;
    }
    setMe(found.position);
    setGoTo(found.position);
    setSelected({ position: found.position });
  }

  const filtered = Object.values(filters).some(Boolean);
  const count = data?.hazards.length ?? 0;

  let summary = "Loading hazards…";
  if (data?.truncated) summary = `Newest ${count} hazards. Zoom in to see more.`;
  else if (count > 0) summary = `${count} ${count === 1 ? "hazard" : "hazards"} in this area`;
  else if (data && filtered) summary = "No hazards here match your filters.";
  else if (data) summary = "No hazards reported here. That doesn't mean the road is safe.";

  return (
    <AppShell fullScreen>
      <h1 className="sr-only">Road hazard map</h1>
      <LiveMap
        hazards={data?.hazards ?? []}
        view={view}
        selectedId={selected?.hazard?.id ?? null}
        selected={selected?.position ?? null}
        place={selected && !selected.hazard && selected.position !== me ? selected.position : null}
        me={me}
        goTo={goTo}
        onView={onView}
        onSelect={(hazard) => setSelected({ position: hazard, hazard })}
        onPlace={(position) => setSelected({ position })}
      />

      <div className="pointer-events-none absolute left-3 right-3 top-3 z-10 flex flex-col items-start gap-2 sm:left-4 sm:right-auto sm:top-4 sm:w-[380px] [&>*]:pointer-events-auto">
        <PlaceSearch onPick={showPlace} className="z-10 w-full" />
        <div className="flex flex-wrap items-start gap-2">
          <FilterPanel filters={filters} onChange={setFilters} />
          <button
            type="button"
            onClick={locate}
            disabled={locating}
            className="btn min-h-11 bg-canvas px-4 text-brand shadow-[0_2px_12px_rgb(11_42_29/20%)] hover:bg-white"
          >
            {locating ? (
              <Loader2 size={16} className="animate-spin" aria-hidden="true" />
            ) : (
              <LocateFixed size={16} aria-hidden="true" />
            )}
            {locating ? "Finding you…" : "Near me"}
          </button>
        </div>

        {locationProblem && (
          <p
            role="alert"
            className="rounded-[10px] bg-canvas px-3.5 py-2 text-[14px] text-body shadow-[0_2px_12px_rgb(11_42_29/20%)]"
          >
            {locationProblem}
          </p>
        )}

        <div
          role="status"
          className="rounded-[10px] bg-canvas px-3.5 py-2 text-[14px] font-medium shadow-[0_2px_12px_rgb(11_42_29/20%)]"
        >
          {error ? (
            <>
              {error.message}{" "}
              <button
                type="button"
                onClick={retry}
                className="font-semibold text-brand underline underline-offset-4"
              >
                Try again
              </button>
            </>
          ) : (
            summary
          )}
        </div>
      </div>

      {!selected && (
        <Link
          href="/reports/new"
          className="btn btn-primary absolute bottom-8 left-3 z-10 shadow-[0_4px_18px_rgb(11_42_29/35%)] sm:left-4"
        >
          <Plus size={17} aria-hidden="true" />
          Report a hazard
        </Link>
      )}

      {selected && (
        <PlacePanel
          key={
            selected.hazard?.id ??
            `${selected.position.latitude},${selected.position.longitude}`
          }
          position={selected.position}
          hazard={selected.hazard}
          place={selected.place}
          onHazard={(hazard) => {
            setGoTo(hazard);
            setSelected({ position: hazard, hazard });
          }}
          onClose={() => setSelected(null)}
        />
      )}
    </AppShell>
  );
}
