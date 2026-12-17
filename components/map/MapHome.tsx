"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { BellRing, Loader2, LocateFixed, Navigation, Plus } from "lucide-react";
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
import { findMe, locationOffMessage } from "@/lib/location";
import { getPlaceName, readHash, type Place } from "@/lib/places";
import {
  decodeShape,
  MY_LOCATION,
  readTripHash,
  type Trip,
  type TripEnds,
  type TripPoint,
} from "@/lib/trips";
import { useLoad } from "@/lib/useLoad";
import FilterPanel from "./FilterPanel";
import {
  NavigationDisplay,
  NavigationIntro,
  NavigationSummary,
  type Result,
} from "./Navigation";
import PlacePanel from "./PlacePanel";
import PlaceSearch from "./PlaceSearch";
import TripPanel from "./TripPanel";
import { hush, say, useNavigation, type Journey, type Live } from "./useNavigation";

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
  const [me, setMe] = useState<(Position & { accuracy: number }) | null>(null);
  const [goTo, setGoTo] = useState<Position | null>(null);
  /** Set while the trip planner is open */
  const [ends, setEnds] = useState<TripEnds | null>(null);
  /** The next press on the map sets the start of the trip */
  const [picking, setPicking] = useState(false);
  const [trip, setTrip] = useState<Trip | null>(null);
  const [locating, setLocating] = useState(false);
  /** Looking for the start of a trip */
  const [finding, setFinding] = useState(false);
  const [locationProblem, setLocationProblem] = useState<string | null>(null);

  /** A trip that is about to start, is going on, or just ended */
  const [ready, setReady] = useState<Journey | null>(null);
  const [journey, setJourney] = useState<Journey | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [following, setFollowing] = useState(true);
  const [voice, setVoice] = useState(true);
  const [passed, setPassed] = useState<MapHazard[]>([]);
  const moving = journey !== null;
  const busy = moving || ready !== null || result !== null;

  const load = useCallback(
    // On the way the map moves all the time, and the trip loads its own hazards
    async (): Promise<ApiResult<HazardPage | null>> =>
      view && !moving ? getHazards(view, filters) : NOT_READY,
    [view, filters, moving]
  );
  const { data, error, retry } = useLoad(load);

  const onView = useCallback((next: MapView) => {
    setView(next);
    setGoTo(null);
  }, []);

  const shape = trip?.shape;
  const route = useMemo(() => (shape ? decodeShape(shape) : null), [shape]);

  // Other pages open the map at a place with /map#6.524400,3.379200,
  // or with a trip, see tripToHash
  useEffect(() => {
    const timer = setTimeout(() => {
      const position = readHash();
      const planned = readTripHash();
      if (!position && !planned) return;
      window.history.replaceState(null, "", window.location.pathname);
      if (planned) {
        setSelected(null);
        const { from, to, pick } = planned;
        setEnds((old) => ({ from, to, version: (old?.version ?? 0) + 1 }));
        setPicking(pick);
        return;
      }
      if (!position) return;
      setGoTo(position);
      setSelected({ position });
    });
    return () => clearTimeout(timer);
  }, []);

  const live = useNavigation(journey, {
    voice,
    onPassed: (hazard) =>
      setPassed((old) =>
        old.length >= 5 || old.some(({ id }) => id === hazard.id) ? old : [...old, hazard]
      ),
    onRefused: () => {
      setJourney(null);
      setLocationProblem(locationOffMessage());
    },
    onArrived: (last) => finish(last, true),
  });
  const travel = useMemo(
    () => live.me && { ...live.me, speed: live.speed },
    [live.me, live.speed]
  );
  const leave = useCallback(() => setFollowing(false), []);

  // Leaving the page ends the trip. It must not start again by itself.
  useEffect(
    () => () => {
      hush();
      setJourney(null);
    },
    []
  );

  function prepare(next: Journey) {
    setSelected(null);
    setPicking(false);
    setResult(null);
    setLocationProblem(null);
    if (next.preview) begin(next);
    else setReady(next);
  }

  function begin(next: Journey) {
    setReady(null);
    if (!next.preview && !navigator.geolocation) {
      setLocationProblem("This browser can't share your location.");
      return;
    }
    // Phones only allow speech later if the first words follow a press
    if (voice && !next.preview) say("Let's go. Drive safely.");
    setPassed([]);
    setFollowing(true);
    setJourney(next);
  }

  function finish(last: Live, arrived: boolean) {
    if (!journey) return;
    if (!arrived) hush();
    if (last.me && !journey.preview) {
      setMe({ ...last.me, accuracy: last.stats.last?.accuracy ?? 0 });
    }
    // Nothing to tell about a trip that ended before it began
    setResult(last.stats.metres > 20 ? { live: last, journey, arrived } : null);
    setJourney(null);
  }

  function showPlace(place: Place) {
    const position = { latitude: place.latitude, longitude: place.longitude };
    setGoTo(position);
    setSelected({ position, place });
  }

  const changeEnds = useCallback(
    (change: (old: TripEnds) => TripEnds) => setEnds((old) => old && change(old)),
    []
  );

  async function openTrip(to: TripPoint | null) {
    const start = me && { name: MY_LOCATION, ...me };
    setSelected(null);
    setEnds((old) => ({
      from: old?.from ?? start,
      to,
      version: (old?.version ?? 0) + 1,
    }));
    if (start || ends?.from) return;

    // Most trips start here. If it fails, the planner has a button and a box.
    setFinding(true);
    const found = await findMe();
    setFinding(false);
    if (!found.ok) return;
    const mine = { ...found.position, accuracy: found.accuracy };
    setMe(mine);
    changeEnds((old) =>
      old.from
        ? old
        : {
            ...old,
            from: { name: MY_LOCATION, ...mine },
            version: old.version + 1,
          }
    );
  }

  async function startFrom({ latitude, longitude }: Position) {
    setPicking(false);
    const point = { latitude, longitude };
    const start = (name: string) =>
      changeEnds((old) => ({
        ...old,
        from: { name, ...point },
        version: old.version + 1,
      }));

    const found = await getPlaceName(point);
    start((found.ok && found.data.name) || "Chosen start");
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
    const mine = { ...found.position, accuracy: found.accuracy };
    setMe(mine);
    setGoTo(mine);
    setSelected({ position: mine });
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
        hazards={moving ? live.hazards : (data?.hazards ?? [])}
        view={view}
        selectedId={selected?.hazard?.id ?? null}
        selected={selected?.position ?? null}
        place={selected && !selected.hazard && selected.position !== me ? selected.position : null}
        me={me}
        travel={travel}
        follow={following}
        onLeave={leave}
        passedIndex={live.index}
        goTo={goTo}
        route={moving ? live.line : route}
        onFoot={trip?.mode === "Walk"}
        onView={onView}
        start={ends?.from ?? null}
        end={ends?.to ?? null}
        onStart={startFrom}
        onSelect={(hazard) =>
          moving
            ? undefined
            : picking ? startFrom(hazard) : setSelected({ position: hazard, hazard })
        }
        onPlace={(position) =>
          moving
            ? undefined
            : picking ? startFrom(position) : setSelected({ position })
        }
      />

      <div
        hidden={moving}
        className="pointer-events-none absolute left-3 right-3 top-3 z-10 flex flex-col items-start gap-2 sm:left-4 sm:right-auto sm:top-4 sm:w-[380px] [&>*]:pointer-events-auto [&[hidden]]:hidden"
      >
        {!ends && (
          <div className="relative z-10 flex w-full gap-2">
            <PlaceSearch onPick={showPlace} className="min-w-0 flex-1" />
            <button
              type="button"
              onClick={() => openTrip(null)}
              aria-label="Plan a trip"
              title="Plan a trip"
              className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand text-white shadow-[0_2px_12px_rgb(11_42_29/20%)] hover:bg-night"
            >
              <Navigation size={19} aria-hidden="true" />
            </button>
          </div>
        )}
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
          <button
            type="button"
            onClick={() => prepare({ trip: null, to: null, preview: false })}
            className="btn min-h-11 bg-canvas px-4 text-brand shadow-[0_2px_12px_rgb(11_42_29/20%)] hover:bg-white"
          >
            <BellRing size={16} aria-hidden="true" />
            Drive
          </button>
        </div>

        {picking && (
          <div
            role="status"
            className="flex items-center gap-4 rounded-[10px] bg-night px-4 py-3 text-[14px] font-medium text-white shadow-[0_2px_12px_rgb(11_42_29/30%)]"
          >
            Move the map, then press the spot where you start.
            <button
              type="button"
              onClick={() => setPicking(false)}
              className="font-semibold text-lime underline underline-offset-4"
            >
              Cancel
            </button>
          </div>
        )}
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
          // Phones need the room for the route. The trip report lists its hazards.
          className={`rounded-[10px] bg-canvas px-3.5 py-2 text-[14px] font-medium shadow-[0_2px_12px_rgb(11_42_29/20%)] ${
            ends && !error ? "max-sm:hidden" : ""
          }`}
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

      {!selected && !ends && !busy && (
        <Link
          href="/reports/new"
          className="btn btn-primary absolute bottom-8 left-3 z-10 shadow-[0_4px_18px_rgb(11_42_29/35%)] sm:left-4"
        >
          <Plus size={17} aria-hidden="true" />
          Report a hazard
        </Link>
      )}

      {ends && (
        <TripPanel
          ends={ends}
          onChange={changeEnds}
          hidden={selected !== null || picking || busy}
          onPickStart={() => setPicking(true)}
          finding={finding}
          onTrip={setTrip}
          onHazard={(hazard) => {
            setGoTo(hazard);
            setSelected({ position: hazard, hazard });
          }}
          onDestination={(to) => showPlace({ ...to, detail: "" })}
          onStart={(trip, to, preview) => prepare({ trip, to, preview })}
          onClose={() => {
            setEnds(null);
            setPicking(false);
          }}
        />
      )}

      {ready && (
        <NavigationIntro
          journey={ready}
          onStart={() => begin(ready)}
          onClose={() => setReady(null)}
        />
      )}
      {journey && (
        <NavigationDisplay
          live={live}
          journey={journey}
          voice={voice}
          following={following}
          onVoice={(on) => {
            setVoice(on);
            if (!on) hush();
          }}
          onFollow={() => setFollowing(true)}
          onStop={() => finish(live, false)}
        />
      )}
      {result && (
        <NavigationSummary
          result={result}
          passed={passed}
          onSaved={retry}
          onClose={() => setResult(null)}
        />
      )}

      {selected && !busy && (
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
          onDirections={openTrip}
          onConfirmed={retry}
          onClose={() => setSelected(null)}
        />
      )}
    </AppShell>
  );
}
