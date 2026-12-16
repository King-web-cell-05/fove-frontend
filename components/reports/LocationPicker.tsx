"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Loader2, LocateFixed } from "lucide-react";
import { Loading } from "@/components/dashboard/Notices";
import PlaceSearch from "@/components/map/PlaceSearch";
import { findMe, formatAccuracy } from "@/lib/location";
import type { Place } from "@/lib/places";
import { FieldError, labelClass } from "./fields";
import type { Position } from "./HazardMap";

const HazardMap = dynamic(() => import("./HazardMap"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center bg-mist">
      <Loading label="Loading the map…" />
    </div>
  ),
});

type Props = {
  position: Position | null;
  /** The road or area under the pin, once it is known */
  near: string | null;
  error?: string;
  onChange: (position: Position) => void;
};

export default function LocationPicker({ position, near, error, onChange }: Props) {
  const [locating, setLocating] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [focus, setFocus] = useState<Position | null>(null);

  function moveTo(next: Position, text: string) {
    setFocus(next);
    onChange(next);
    setMessage(text);
  }

  function pickPlace({ name, latitude, longitude }: Place) {
    moveTo(
      { latitude, longitude },
      `The pin is in the middle of ${name}. Now drag it, or tap the map, to the exact spot of the hazard.`
    );
  }

  async function locate() {
    setLocating(true);
    setMessage(null);
    const found = await findMe();
    setLocating(false);

    if (!found.ok) {
      setMessage(`${found.message} Search for the place instead, or tap it on the map.`);
      return;
    }
    moveTo(
      found.position,
      `Found you to within about ${formatAccuracy(found.accuracy)}. Drag the pin if the hazard is somewhere else.`
    );
  }

  return (
    <fieldset>
      <legend className={labelClass}>Where is the hazard?</legend>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <PlaceSearch
          inputId="location"
          inline
          placeholder="Search a road, area or landmark"
          onPick={pickPlace}
          className="min-w-0 sm:flex-1"
        />
        <button
          type="button"
          onClick={locate}
          disabled={locating}
          className="btn btn-secondary min-h-12 px-4"
        >
          {locating ? (
            <Loader2 size={16} className="animate-spin" aria-hidden="true" />
          ) : (
            <LocateFixed size={16} aria-hidden="true" />
          )}
          {locating ? "Finding you…" : "Use my location"}
        </button>
      </div>
      <div role="alert">
        <FieldError id="location-error" message={error} />
      </div>

      <p role="status" className="mt-3 text-[14px] text-body">
        {message ?? "You can also tap the exact spot on the map."}
      </p>

      <div className="mt-3 h-[340px] overflow-hidden rounded-xl border border-[#c9d5c7]">
        <HazardMap
          position={position}
          focus={focus}
          onPick={(next) => {
            setMessage("Pin placed. Drag it if it is not exactly right.");
            onChange(next);
          }}
        />
      </div>
      {position && near && (
        <p role="status" className="mt-2.5 text-[14px] text-body">
          Pin near <span className="font-semibold text-ink">{near}</span>
        </p>
      )}
    </fieldset>
  );
}
