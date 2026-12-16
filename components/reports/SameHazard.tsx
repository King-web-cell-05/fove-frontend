"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { SEVERITY_PIN, STAGE_LABELS, type SameHazard as Match } from "@/lib/map";
import { formatDistance } from "@/lib/places";
import { formatDate } from "@/lib/reports";

type Props = {
  matches: Match[];
  busy: boolean;
  onJoin: (hazardId: string) => void;
  onDifferent: () => void;
};

/** Asks whether the report is about a hazard that is already on the map. */
export default function SameHazard({ matches, busy, onJoin, onDifferent }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);

  // It appears after pressing "Submit", so take everyone to the question
  useEffect(() => heading.current?.focus(), []);

  return (
    <section
      aria-labelledby="same-heading"
      className="rounded-2xl border border-line bg-white p-5 sm:p-6"
    >
      <h2
        ref={heading}
        id="same-heading"
        tabIndex={-1}
        className="scroll-mt-24 text-[21px] outline-none"
      >
        Is it one of these?
      </h2>
      <p className="mt-2 text-[15px] text-body">
        Someone already reported this close to your pin. Adding your report to it shows
        how many people are affected.
      </p>

      <ul className="mt-5 divide-y divide-line border-y border-line">
        {matches.map((hazard) => (
          <li
            key={hazard.id}
            className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4"
          >
            <div className="flex min-w-0 items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ background: SEVERITY_PIN[hazard.severity].color }}
              />
              <div className="min-w-0">
                <p className="break-words font-semibold">
                  {hazard.category}
                  {hazard.roadName && `, ${hazard.roadName}`}
                </p>
                <p className="text-[14px] text-muted">
                  About {formatDistance(hazard.distanceMetres / 1000)} from your pin.{" "}
                  {STAGE_LABELS[hazard.stage]}. {hazard.reportCount}{" "}
                  {hazard.reportCount === 1 ? "report" : "reports"} since{" "}
                  {formatDate(hazard.reportedAt)}.
                </p>
              </div>
            </div>
            {hazard.ownReportId ? (
              <Link
                href={`/reports/${hazard.ownReportId}`}
                className="btn btn-secondary min-h-11 px-4"
              >
                You reported this. View it
              </Link>
            ) : (
              <button
                type="button"
                disabled={busy}
                onClick={() => onJoin(hazard.id)}
                className="btn btn-primary min-h-11 px-4"
              >
                Yes, it&apos;s this one
              </button>
            )}
          </li>
        ))}
      </ul>

      <button
        type="button"
        disabled={busy}
        onClick={onDifferent}
        className="btn btn-secondary mt-5 w-full sm:w-auto"
      >
        No, mine is a different hazard
      </button>
    </section>
  );
}
