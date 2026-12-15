"use client";

import { useCallback } from "react";
import { ExternalLink } from "lucide-react";
import type { Position } from "@/components/reports/HazardMap";
import { getNamedPhotos, streetViewUrl } from "@/lib/places";
import { useLoad } from "@/lib/useLoad";
import PhotoStrip from "./PhotoStrip";

type Props = {
  name: string;
  position: Position;
};

/** Photos of one road or place itself, and a way to look around there. */
export default function NamedPhotos({ name, position: { latitude, longitude } }: Props) {
  const load = useCallback(
    () => getNamedPhotos(name, { latitude, longitude }),
    [name, latitude, longitude]
  );
  const { data: photos, error, retry } = useLoad(load);

  return (
    <div>
      {error ? (
        <p className="text-[14px] text-muted">
          {error.message}{" "}
          <button
            type="button"
            onClick={retry}
            className="font-semibold text-brand underline underline-offset-4"
          >
            Try again
          </button>
        </p>
      ) : !photos ? (
        <div aria-hidden="true" className="h-[150px] animate-pulse rounded-xl bg-mist" />
      ) : photos.length === 0 ? (
        <p className="text-[14px] text-muted">No free photos of {name} yet.</p>
      ) : (
        <PhotoStrip
          label={`Photos of ${name}`}
          photos={photos.map((photo) => ({ ...photo, href: photo.sourceUrl }))}
        />
      )}
      <StreetViewLink position={{ latitude, longitude }} />
    </div>
  );
}

/** Street View does not cover every road. Google then shows its normal map. */
export function StreetViewLink({ position }: { position: Position }) {
  return (
    <a
      href={streetViewUrl(position)}
      target="_blank"
      rel="noreferrer"
      className="mt-1 inline-flex min-h-9 items-center gap-1.5 text-[14px] font-semibold text-brand underline underline-offset-4"
    >
      Look around in Google Street View
      <ExternalLink size={14} aria-hidden="true" />
    </a>
  );
}
