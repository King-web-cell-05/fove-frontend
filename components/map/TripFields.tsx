"use client";

import { useCallback, useState } from "react";
import { ArrowUpDown, Loader2, LocateFixed, MapPin } from "lucide-react";
import { findMe, formatAccuracy } from "@/lib/location";
import { getPlaceName, type Place } from "@/lib/places";
import { useLoad } from "@/lib/useLoad";
import { MY_LOCATION, type TripEnds, type TripPoint } from "@/lib/trips";
import PlaceSearch from "./PlaceSearch";

type Props = {
  ends: TripEnds;
  onChange: (change: (old: TripEnds) => TripEnds) => void;
  /** Lets the user press the map where the trip starts */
  onPickStart: () => void;
  /** True while the page itself is already looking for the user */
  finding?: boolean;
  /** Shows results inside the page flow, for use in a scrolling panel */
  inline?: boolean;
  /** For a dark background */
  dark?: boolean;
};

const toPoint = ({ name, latitude, longitude }: Place): TripPoint => ({
  name,
  latitude,
  longitude,
});

export default function TripFields({ ends, onChange, onPickStart, finding, inline, dark }: Props) {
  const [asked, setAsked] = useState(false);
  const locating = asked || finding;
  const [problem, setProblem] = useState<string | null>(null);

  async function useMe() {
    setAsked(true);
    setProblem(null);
    const found = await findMe();
    setAsked(false);

    if (!found.ok) {
      setProblem(
        ends.from?.name === MY_LOCATION
          ? `${found.message} Your earlier location is still used.`
          : `${found.message} Type where you start, or choose it on the map.`
      );
      return;
    }
    onChange((old) => ({
      ...old,
      from: { name: MY_LOCATION, ...found.position, accuracy: found.accuracy },
      version: old.version + 1,
    }));
  }

  const link = dark ? "text-lime" : "text-brand";

  return (
    <div>
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1 space-y-2">
          <PlaceSearch
            key={`from-${ends.version}`}
            label="From"
            placeholder="Where do you start?"
            initialText={ends.from?.name}
            inline={inline}
            onPick={(place) => onChange((old) => ({ ...old, from: toPoint(place) }))}
            onEdit={() => onChange((old) => ({ ...old, from: null }))}
            className="z-20"
          />
          <PlaceSearch
            key={`to-${ends.version}`}
            label="To"
            placeholder="Where are you going?"
            initialText={ends.to?.name}
            inline={inline}
            onPick={(place) => onChange((old) => ({ ...old, to: toPoint(place) }))}
            onEdit={() => onChange((old) => ({ ...old, to: null }))}
            className="z-10"
          />
        </div>
        <button
          type="button"
          aria-label="Swap start and destination"
          onClick={() =>
            onChange(({ from, to, version }) => ({
              from: to,
              to: from,
              version: version + 1,
            }))
          }
          className={`mt-[30px] grid h-11 w-11 shrink-0 place-items-center rounded-xl ${
            dark ? "text-white hover:bg-white/10" : "text-brand hover:bg-mist"
          }`}
        >
          <ArrowUpDown size={18} aria-hidden="true" />
        </button>
      </div>

      {ends.from?.name === MY_LOCATION && <FoundNear point={ends.from} dark={dark} />}
      <div className="mt-2 flex flex-wrap gap-x-5">
        <button
          type="button"
          onClick={useMe}
          disabled={locating}
          className={`inline-flex min-h-10 items-center gap-2 text-[14px] font-semibold ${link}`}
        >
          {locating ? (
            <Loader2 size={16} className="animate-spin" aria-hidden="true" />
          ) : (
            <LocateFixed size={16} aria-hidden="true" />
          )}
          {locating
            ? "Finding you…"
            : ends.from?.name === MY_LOCATION
              ? "Find me again"
              : "Start from my location"}
        </button>
        <button
          type="button"
          onClick={onPickStart}
          className={`inline-flex min-h-10 items-center gap-2 text-[14px] font-semibold ${link}`}
        >
          <MapPin size={16} aria-hidden="true" />
          Set start on the map
        </button>
      </div>
      {problem && (
        <p
          role="alert"
          className={`mt-1 text-[14px] font-medium ${dark ? "text-[#ffc9c1]" : "text-[#b23d2e]"}`}
        >
          {problem}
        </p>
      )}
    </div>
  );
}

/** Names the street that was found, so that the user can see if it is wrong. */
function FoundNear({ point, dark }: { point: TripPoint; dark?: boolean }) {
  const { latitude, longitude, accuracy } = point;
  const load = useCallback(
    () => getPlaceName({ latitude, longitude }),
    [latitude, longitude]
  );
  const { data } = useLoad(load);
  const where = [data?.name, data?.detail].filter(Boolean).join(", ");

  return (
    <p role="status" className={`mt-2.5 text-[14px] ${dark ? "text-white/80" : "text-body"}`}>
      {where ? `Found you near ${where}` : "Found you"}
      {accuracy ? `, to within about ${formatAccuracy(accuracy)}` : ""}. If that is wrong,
      set your start on the map.
    </p>
  );
}
