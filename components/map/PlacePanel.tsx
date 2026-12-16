"use client";

import { useCallback, useState, type ReactNode } from "react";
import Link from "next/link";
import { Navigation } from "lucide-react";
import type { Position } from "@/components/reports/HazardMap";
import { SEVERITY_PIN, STAGE_LABELS, type MapHazard } from "@/lib/map";
import { getPlaceName, toHash } from "@/lib/places";
import { formatDate, REPORT_AREA, SEVERITIES } from "@/lib/reports";
import type { TripPoint } from "@/lib/trips";
import { useLoad } from "@/lib/useLoad";
import Panel from "./Panel";
import NamedPhotos from "./NamedPhotos";
import PlacePhotos from "./PlacePhotos";
import StillThere from "./StillThere";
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
  onDirections: (to: TripPoint) => void;
  /** Called after the user said whether the hazard is still there */
  onConfirmed: () => void;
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

function CoveredPlace({
  position,
  hazard,
  place,
  onHazard,
  onDirections,
  onConfirmed,
  onClose,
}: Props) {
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
      {hazard && hazard.stage !== "Resolved" && (
        <div className="mt-4 border-t border-line pt-4">
          <StillThere hazard={hazard} onSaved={onConfirmed} />
        </div>
      )}

      <div className="mt-4 flex gap-2 [&>*]:min-h-11 [&>*]:flex-1 [&>*]:px-3">
        <button
          type="button"
          onClick={() =>
            onDirections({ name: found?.name ?? "Chosen place", latitude, longitude })
          }
          className="btn btn-primary"
        >
          <Navigation size={16} aria-hidden="true" />
          Directions
        </button>
        {hazard?.ownReportId && (
          <Link href={`/reports/${hazard.ownReportId}`} className="btn btn-secondary">
            View your report
          </Link>
        )}
        {!hazard && (
          <Link href={`/reports/new${toHash(position)}`} className="btn btn-secondary">
            Report a hazard
          </Link>
        )}
      </div>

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
            {found?.name && (
              <section aria-labelledby="named-heading">
                <h3 id="named-heading" className="mb-2.5 text-[15px]">
                  Photos of {found.name}
                </h3>
                <NamedPhotos name={found.name} position={position} />
              </section>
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
    ...(hazard.reportCount > 1
      ? [["Reports", `${hazard.reportCount} people`] as [string, ReactNode]]
      : []),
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
