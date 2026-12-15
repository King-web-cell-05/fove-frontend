"use client";

import { useCallback } from "react";
import type { Position } from "@/components/reports/HazardMap";
import { distanceKm, formatDistance, getPlacePhotos } from "@/lib/places";
import { useLoad } from "@/lib/useLoad";
import PhotoStrip from "./PhotoStrip";

/** Photos of known places around a position, such as landmarks. */
export default function PlacePhotos({ latitude, longitude }: Position) {
  const load = useCallback(
    () => getPlacePhotos({ latitude, longitude }),
    [latitude, longitude]
  );
  const { data: photos, error } = useLoad(load);

  if (error) return <p className="text-[14px] text-muted">{error.message}</p>;
  if (!photos) {
    return <div aria-hidden="true" className="h-[150px] animate-pulse rounded-xl bg-mist" />;
  }
  if (photos.length === 0) {
    return <p className="text-[14px] text-muted">No photos of places around here yet.</p>;
  }

  return (
    <PhotoStrip
      label="Photos of places nearby"
      photos={photos.map((photo) => ({
        ...photo,
        href: photo.articleUrl,
        note: `${formatDistance(distanceKm({ latitude, longitude }, photo))} away · `,
      }))}
    />
  );
}
