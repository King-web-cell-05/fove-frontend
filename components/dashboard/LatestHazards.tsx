"use client";

import Link from "next/link";
import { getHazards, SEVERITY_PIN, STAGE_LABELS } from "@/lib/map";
import { toHash } from "@/lib/places";
import { formatDate, REPORT_AREA } from "@/lib/reports";
import { useLoad } from "@/lib/useLoad";
import { ErrorNotice, Loading } from "./Notices";

const loadAll = () => getHazards(REPORT_AREA);

/** The newest open hazards from everyone, in the whole country. */
export default function LatestHazards() {
  const { data, error, retry } = useLoad(loadAll);

  return (
    <section aria-labelledby="latest-heading">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 id="latest-heading" className="text-[22px]">
          Latest in Nigeria
        </h2>
        {data && data.hazards.length > 0 && (
          <p className="text-[14px] text-muted">
            {data.hazards.length}
            {data.truncated && "+"} open
          </p>
        )}
      </div>

      {error && <ErrorNotice message={error.message} onRetry={retry} />}
      {!data && !error && <Loading label="Loading hazards…" />}
      {data?.hazards.length === 0 && (
        <p className="text-[15px] text-body">
          Nobody has an open hazard report right now. That doesn&apos;t mean the
          roads are safe.
        </p>
      )}
      {data && data.hazards.length > 0 && (
        <ul className="divide-y divide-line border-y border-line">
          {data.hazards.slice(0, 5).map((hazard) => (
            <li key={hazard.id}>
              <Link
                href={`/map${toHash(hazard)}`}
                className="group flex items-start gap-3 py-3"
              >
                <span
                  aria-hidden="true"
                  className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ background: SEVERITY_PIN[hazard.severity].color }}
                />
                <span className="min-w-0">
                  <span className="block truncate text-[15px] font-semibold underline-offset-4 group-hover:underline">
                    {hazard.category}
                    {hazard.roadName && `, ${hazard.roadName}`}
                  </span>
                  <span className="block text-[13px] text-muted">
                    {hazard.severity}. {STAGE_LABELS[hazard.stage]}.{" "}
                    {formatDate(hazard.reportedAt)}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
