"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import type { Position } from "@/components/reports/HazardMap";
import { SEVERITY_PIN, STAGE_LABELS, type MapHazard } from "@/lib/map";
import { getPlaceName, toHash } from "@/lib/places";
import { formatDate, REPORT_AREA, SEVERITIES } from "@/lib/reports";
import { useLoad } from "@/lib/useLoad";
import PlacePhotos from "./PlacePhotos";
import RoadReport, { RADIUS_KM, useNearbyHazards } from "./RoadReport";
import {
  DrivingAdvice,
  useWeather,
  WeatherCredit,
  WeatherDetails,
  WeatherGate,
  WeatherNow,
} from "./WeatherSummary";

type Props = {
  position: Position;
  /** Missing when the user tapped a spot without a hazard */
  hazard?: MapHazard;
  /** Known when the user came from the search box */
  place?: { name: string; detail: string };
  onHazard: (hazard: MapHazard) => void;
  onClose: () => void;
};

const TABS = ["Overview", "Weather", "Road report"] as const;

// General advice for the type of hazard, not a description of this one
const ADVICE: Record<string, string> = {
  Pothole: "Slow down early. Don't swerve into another lane to avoid it.",
  "Road crack": "Keep both hands on the wheel and slow down, above all on a motorcycle.",
  "Damaged road surface": "Slow down and leave more space. Loose stones make braking longer.",
  Flooding: "Don't drive into water if you can't see the road. Turn back or wait.",
  "Road obstruction": "Slow down, switch on your hazard lights and pass only when it is clear.",
};

function isCovered({ latitude, longitude }: Position) {
  return (
    latitude >= REPORT_AREA.south &&
    latitude <= REPORT_AREA.north &&
    longitude >= REPORT_AREA.west &&
    longitude <= REPORT_AREA.east
  );
}

export default function PlacePanel(props: Props) {
  if (isCovered(props.position)) return <CoveredPlace {...props} />;
  return (
    <Panel title="This place" onClose={props.onClose}>
      <p className="mt-4 text-[14px] text-body">
        Weather and reporting are only available in Nigeria for now.
      </p>
    </Panel>
  );
}

function Panel({
  title,
  subtitle,
  onClose,
  children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const heading = useRef<HTMLHeadingElement>(null);

  // Take keyboard and screen reader users to what just opened
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);

  return (
    <section
      aria-labelledby="place-heading"
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      className="absolute inset-x-0 bottom-0 z-20 max-h-[62%] overflow-y-auto overflow-x-hidden overscroll-contain rounded-t-2xl bg-canvas p-5 shadow-[0_-6px_30px_rgb(11_42_29/18%)] sm:inset-x-auto sm:bottom-auto sm:right-4 sm:top-4 sm:max-h-[calc(100%-2rem)] sm:w-[400px] sm:rounded-2xl sm:shadow-[0_8px_30px_rgb(11_42_29/18%)]"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2
            ref={heading}
            id="place-heading"
            tabIndex={-1}
            className="break-words pt-1 text-[23px] outline-none"
          >
            {title}
          </h2>
          {subtitle && <p className="mt-1.5 break-words text-[14px] text-muted">{subtitle}</p>}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="-mr-1.5 -mt-1 grid h-10 w-10 shrink-0 place-items-center rounded-full text-body hover:bg-mist"
        >
          <X size={19} aria-hidden="true" />
        </button>
      </div>
      {children}
    </section>
  );
}

function CoveredPlace({ position, hazard, place, onHazard, onClose }: Props) {
  const { latitude, longitude } = position;
  const [tab, setTab] = useState<(typeof TABS)[number]>("Overview");
  const weather = useWeather(position);
  const nearby = useNearbyHazards(position);

  const loadName = useCallback(
    async () =>
      place
        ? { ok: true as const, data: place }
        : getPlaceName({ latitude, longitude }),
    [place, latitude, longitude]
  );
  // If the name can't be found, the coordinates below are still correct
  const { data: found } = useLoad(loadName);

  const coordinates = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
  const where = [found?.name, found?.detail].filter(Boolean).join(", ");

  return (
    <Panel
      title={hazard ? hazard.category : (found?.name ?? "This place")}
      subtitle={(hazard ? where : found?.detail) || coordinates}
      onClose={onClose}
    >
      {hazard && <HazardFacts hazard={hazard} />}

      {hazard?.ownReportId ? (
        <Link
          href={`/reports/${hazard.ownReportId}`}
          className="btn btn-secondary mt-4 min-h-11 w-full"
        >
          View your report
        </Link>
      ) : (
        !hazard && (
          <Link
            href={`/reports/new${toHash(position)}`}
            className="btn btn-primary mt-4 min-h-11 w-full"
          >
            Report a hazard here
          </Link>
        )
      )}

      <div
        role="group"
        aria-label="Show"
        className="mt-5 grid grid-cols-3 gap-1 rounded-xl bg-mist p-1"
      >
        {TABS.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={tab === name}
            onClick={() => setTab(name)}
            className="min-h-10 rounded-lg text-[14px] font-semibold text-body aria-pressed:bg-white aria-pressed:text-brand aria-pressed:shadow-[0_1px_4px_rgb(11_42_29/14%)]"
          >
            {name}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {tab === "Overview" && (
          <div className="space-y-5">
            <WeatherGate weather={weather}>
              {(data) => (
                <div className="space-y-4">
                  <WeatherNow weather={data} />
                  <DrivingAdvice driving={data.driving} />
                </div>
              )}
            </WeatherGate>
            {nearby.data && (
              <button
                type="button"
                onClick={() => setTab("Road report")}
                className="flex w-full items-center justify-between gap-3 border-y border-line py-3 text-left text-[14px] hover:text-brand"
              >
                <span>
                  <span className="font-semibold">
                    {nearby.data.length} open{" "}
                    {nearby.data.length === 1 ? "hazard" : "hazards"}
                  </span>{" "}
                  reported within {RADIUS_KM} km
                </span>
                <span className="font-semibold text-brand underline underline-offset-4">
                  See all
                </span>
              </button>
            )}
            <section aria-labelledby="photos-heading">
              <h3 id="photos-heading" className="mb-2.5 text-[15px]">
                Places around here
              </h3>
              <PlacePhotos latitude={latitude} longitude={longitude} />
            </section>
            {weather.data && <WeatherCredit weather={weather.data} />}
          </div>
        )}

        {tab === "Weather" && (
          <WeatherGate weather={weather}>
            {(data) => (
              <div className="space-y-5">
                <DrivingAdvice driving={data.driving} />
                <WeatherDetails weather={data} />
              </div>
            )}
          </WeatherGate>
        )}

        {tab === "Road report" && (
          <RoadReport nearby={nearby} currentId={hazard?.id} onSelect={onHazard} />
        )}
      </div>
    </Panel>
  );
}

function HazardFacts({ hazard }: { hazard: MapHazard }) {
  const hint = SEVERITIES.find(({ value }) => value === hazard.severity)?.hint;
  const facts: [string, ReactNode][] = [
    [
      "Severity",
      <span key="severity" className="inline-flex items-center gap-2">
        <span
          aria-hidden="true"
          className="h-2.5 w-2.5 shrink-0 rounded-full"
          style={{ background: SEVERITY_PIN[hazard.severity].color }}
        />
        {hazard.severity}. {hint}
      </span>,
    ],
    ["Status", STAGE_LABELS[hazard.stage]],
    ...(hazard.roadName ? [["Road", hazard.roadName] as [string, ReactNode]] : []),
    ["Reported", formatDate(hazard.reportedAt, true)],
  ];

  return (
    <>
      <dl className="mt-4 space-y-1.5 text-[14px]">
        {facts.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="text-muted">{label}</dt>
            <dd className="min-w-0 break-words text-right font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      {hazard.stage !== "Resolved" && ADVICE[hazard.category] && (
        <p className="mt-3 border-l-2 border-brand pl-3 text-[14px] text-body">
          {ADVICE[hazard.category]}
        </p>
      )}
    </>
  );
}
