"use client";

import { useCallback } from "react";
import Image from "next/image";
import type { Position } from "@/components/reports/HazardMap";
import { distanceKm, formatDistance, getPlacePhotos } from "@/lib/places";
import { useLoad } from "@/lib/useLoad";

/** Photos of known places around a position. Shows nothing if there are none. */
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
    <ul
      aria-label="Photos of places nearby"
      className="-mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:thin]"
    >
      {photos.map((photo) => (
        <li key={photo.imageUrl} className="w-[220px] shrink-0 snap-start">
          <a
            href={photo.articleUrl}
            target="_blank"
            rel="noreferrer"
            className="group relative block h-[150px] overflow-hidden rounded-xl bg-mist"
          >
            {/* Wikimedia already sends a small version */}
            <Image
              src={photo.imageUrl}
              alt={photo.title}
              fill
              unoptimized
              sizes="220px"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </a>
          <p className="mt-2 truncate text-[14px] font-semibold">{photo.title}</p>
          <p className="break-words text-[12px] leading-snug text-muted">
            {formatDistance(distanceKm({ latitude, longitude }, photo))} away ·{" "}
            <a
              href={photo.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2"
              title={`Photo by ${photo.author}`}
            >
              {photo.author}
            </a>
            {", "}
            {photo.licenseUrl ? (
              <a
                href={photo.licenseUrl}
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-2"
              >
                {photo.license}
              </a>
            ) : (
              photo.license
            )}
          </p>
        </li>
      ))}
    </ul>
  );
}
