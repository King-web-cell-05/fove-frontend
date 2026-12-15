"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import type { Position } from "@/components/reports/HazardMap";
import { SEVERITY_PIN, STAGE_LABELS, type MapHazard } from "@/lib/map";
import { formatDate, REPORT_AREA } from "@/lib/reports";
import WeatherSummary from "./WeatherSummary";

type Props = {
  position: Position;
  /** Missing when the user tapped a spot without a hazard */
  hazard?: MapHazard;
  onClose: () => void;
};

/** The part after # stays in the browser and is not sent to any server. */
const reportLink = ({ latitude, longitude }: Position) =>
  `/reports/new#${latitude.toFixed(6)},${longitude.toFixed(6)}`;

function isCovered({ latitude, longitude }: Position) {
  return (
    latitude >= REPORT_AREA.south &&
    latitude <= REPORT_AREA.north &&
    longitude >= REPORT_AREA.west &&
    longitude <= REPORT_AREA.east
  );
}

export default function PlacePanel({ position, hazard, onClose }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);

  // Take keyboard and screen reader users to what just opened
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);

  return (
    <section
      aria-labelledby="place-heading"
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      className="absolute inset-x-0 bottom-0 z-20 max-h-[62%] overflow-y-auto rounded-t-2xl bg-canvas p-5 shadow-[0_-6px_30px_rgb(11_42_29/18%)] sm:inset-x-auto sm:bottom-auto sm:right-4 sm:top-4 sm:max-h-[calc(100%-2rem)] sm:w-[360px] sm:rounded-2xl sm:shadow-[0_8px_30px_rgb(11_42_29/18%)]"
    >
      <div className="flex items-start justify-between gap-4">
        <h2
          ref={heading}
          id="place-heading"
          tabIndex={-1}
          className="pt-1 text-[21px] outline-none"
        >
          {hazard ? hazard.category : "This place"}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="-mr-1.5 -mt-1 grid h-10 w-10 shrink-0 place-items-center rounded-full text-body hover:bg-mist"
        >
          <X size={19} aria-hidden="true" />
        </button>
      </div>

      {hazard ? (
        <>
          <dl className="mt-3 space-y-1.5 text-[14px]">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Severity</dt>
              <dd className="flex items-center gap-2 font-semibold">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: SEVERITY_PIN[hazard.severity].color }}
                />
                {hazard.severity}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Status</dt>
              <dd className="text-right font-semibold">{STAGE_LABELS[hazard.stage]}</dd>
            </div>
            {hazard.roadName && (
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Road</dt>
                <dd className="min-w-0 break-words text-right font-semibold">
                  {hazard.roadName}
                </dd>
              </div>
            )}
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Reported</dt>
              <dd className="font-semibold">{formatDate(hazard.reportedAt)}</dd>
            </div>
          </dl>
          {hazard.ownReportId && (
            <Link
              href={`/reports/${hazard.ownReportId}`}
              className="btn btn-secondary mt-4 min-h-11 w-full"
            >
              View your report
            </Link>
          )}
        </>
      ) : (
        <>
          <p className="mt-1 text-[14px] text-muted">
            {position.latitude.toFixed(5)}, {position.longitude.toFixed(5)}
          </p>
          {isCovered(position) && (
            <Link href={reportLink(position)} className="btn btn-primary mt-4 min-h-11 w-full">
              Report a hazard here
            </Link>
          )}
        </>
      )}

      <div className="mt-5 border-t border-line pt-5">
        {isCovered(position) ? (
          <WeatherSummary latitude={position.latitude} longitude={position.longitude} />
        ) : (
          <p className="text-[14px] text-body">
            Weather and reporting are only available in Nigeria for now.
          </p>
        )}
      </div>
    </section>
  );
}
