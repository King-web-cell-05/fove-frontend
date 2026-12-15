"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Loader2, LocateFixed } from "lucide-react";
import { Loading } from "@/components/dashboard/Notices";
import { FieldError, inputClass, labelClass } from "./fields";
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
  // Kept as text so that people can type freely
  latitude: string;
  longitude: string;
  position: Position | null;
  errors: { latitude?: string; longitude?: string };
  onChange: (latitude: string, longitude: string) => void;
};

const OTHER_WAYS = "Choose a point on the map or type the coordinates.";

export default function LocationPicker({
  latitude,
  longitude,
  position,
  errors,
  onChange,
}: Props) {
  const [locating, setLocating] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [focus, setFocus] = useState<Position | null>(null);

  // Six decimals is about 10 cm, which is more than enough
  const pick = (next: Position) =>
    onChange(next.latitude.toFixed(6), next.longitude.toFixed(6));

  function locate() {
    if (!navigator.geolocation) {
      setMessage(`This browser can't share your location. ${OTHER_WAYS}`);
      return;
    }

    setLocating(true);
    setMessage(null);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const found = { latitude: coords.latitude, longitude: coords.longitude };
        const metres = Math.max(1, Math.round(coords.accuracy));
        setLocating(false);
        setFocus(found);
        pick(found);
        setMessage(
          `Found you to within about ${metres.toLocaleString("en-NG")} m. Drag the pin if the hazard is somewhere else.`
        );
      },
      (error) => {
        setLocating(false);
        setMessage(
          error.code === error.PERMISSION_DENIED
            ? `Location access is off. ${OTHER_WAYS}`
            : `We couldn't find your location. ${OTHER_WAYS}`
        );
      },
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 30_000 }
    );
  }

  return (
    <fieldset>
      <legend className={labelClass}>Location</legend>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="button"
          onClick={locate}
          disabled={locating}
          className="btn btn-secondary min-h-11 px-4"
        >
          {locating ? (
            <Loader2 size={16} className="animate-spin" aria-hidden="true" />
          ) : (
            <LocateFixed size={16} aria-hidden="true" />
          )}
          {locating ? "Finding you…" : "Use my location"}
        </button>
        <p className="text-[14px] text-muted">or choose a point on the map</p>
      </div>

      <p role="status" className={message ? "mt-3 text-[14px] text-body" : "sr-only"}>
        {message}
      </p>

      <div className="mt-4 h-[340px] overflow-hidden rounded-xl border border-[#c9d5c7]">
        <HazardMap position={position} focus={focus} onPick={pick} />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="latitude" className={labelClass}>
            Latitude
          </label>
          <input
            id="latitude"
            inputMode="decimal"
            autoComplete="off"
            placeholder="6.524400"
            value={latitude}
            onChange={(event) => onChange(event.target.value, longitude)}
            aria-invalid={Boolean(errors.latitude)}
            aria-describedby={errors.latitude ? "latitude-error" : undefined}
            className={inputClass(errors.latitude)}
          />
          <FieldError id="latitude-error" message={errors.latitude} />
        </div>
        <div>
          <label htmlFor="longitude" className={labelClass}>
            Longitude
          </label>
          <input
            id="longitude"
            inputMode="decimal"
            autoComplete="off"
            placeholder="3.379200"
            value={longitude}
            onChange={(event) => onChange(latitude, event.target.value)}
            aria-invalid={Boolean(errors.longitude)}
            aria-describedby={errors.longitude ? "longitude-error" : undefined}
            className={inputClass(errors.longitude)}
          />
          <FieldError id="longitude-error" message={errors.longitude} />
        </div>
      </div>
    </fieldset>
  );
}
