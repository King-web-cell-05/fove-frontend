"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bike,
  Bus,
  Car,
  Footprints,
  Info,
  Loader2,
  Motorbike,
  Navigation,
  Play,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import { Loading } from "@/components/dashboard/Notices";
import type { ApiResult } from "@/lib/api";
import { SEVERITY_PIN, STAGE_LABELS, type MapHazard } from "@/lib/map";
import { formatDistance } from "@/lib/places";
import {
  formatMinutes,
  MY_LOCATION,
  planTrip,
  type Trip,
  type TripEnds,
  type TripMode,
  type TripPoint,
} from "@/lib/trips";
import Panel from "./Panel";
import NamedPhotos, { StreetViewLink } from "./NamedPhotos";
import PlacePhotos from "./PlacePhotos";
import TripFields from "./TripFields";
import {
  ADVICE_STYLES,
  CONDITIONS,
  dayAndTime,
  DrivingAdvice,
  useWeather,
  WeatherDetails,
  WeatherGate,
  weekday,
} from "./WeatherSummary";

const MODES: { mode: TripMode; label: string; Icon: LucideIcon }[] = [
  { mode: "Car", label: "Car", Icon: Car },
  { mode: "Bus", label: "Bus", Icon: Bus },
  { mode: "Motorcycle", label: "Motorbike", Icon: Motorbike },
  { mode: "Bicycle", label: "Bicycle", Icon: Bike },
  { mode: "Walk", label: "Walk", Icon: Footprints },
];

const TABS = ["Overview", "Weather", "Roads"] as const;
type Tab = (typeof TABS)[number];

const REPORT_TITLES = {
  Danger: "Serious warnings for this trip",
  Care: "Take extra care on this trip",
  NoWarning: "No warnings found for this trip",
} as const;

type Props = {
  ends: TripEnds;
  onChange: (change: (old: TripEnds) => TripEnds) => void;
  onPickStart: () => void;
  /** True while the map is looking for the user */
  finding: boolean;
  hidden: boolean;
  /** The trip to draw on the map. Must keep the same identity. */
  onTrip: (trip: Trip | null) => void;
  onHazard: (hazard: MapHazard) => void;
  onDestination: (place: TripPoint) => void;
  /** Follows the user along this trip, or only shows how that looks */
  onStart: (trip: Trip, to: TripPoint, preview: boolean) => void;
  onClose: () => void;
};

export default function TripPanel({
  ends,
  onChange,
  onPickStart,
  finding,
  hidden,
  onTrip,
  onHazard,
  onDestination,
  onStart,
  onClose,
}: Props) {
  const { from, to } = ends;
  return (
    <Panel title="Plan a trip" hidden={hidden} onClose={onClose}>
      <div className="mt-4">
        <TripFields ends={ends} onChange={onChange} onPickStart={onPickStart} finding={finding} inline />
      </div>
      {from && to ? (
        <Results
          key={[from.latitude, from.longitude, to.latitude, to.longitude].join()}
          from={from}
          to={to}
          onTrip={onTrip}
          onHazard={onHazard}
          onDestination={onDestination}
          onStart={onStart}
        />
      ) : (
        <p className="mt-3 text-[14px] text-body">
          Choose both places to see travel times, the roads you will use, hazards,
          weather and photos of the destination.
        </p>
      )}
    </Panel>
  );
}

type Answers = Partial<Record<TripMode, ApiResult<Trip>>>;

/** Asks for one way of travelling at a time, so the first answer shows quickly. */
function useTrips(from: TripPoint, to: TripPoint) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Answers>({});
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;

    async function askAll() {
      for (const { mode } of MODES) {
        const answer = await planTrip(from, to, mode);
        if (!current) return;
        if (!answer.ok && answer.status === 401) {
          router.replace("/login");
          return;
        }
        setAnswers((old) => ({ ...old, [mode]: answer }));

        // If the service itself is in trouble, don't ask four more times
        if (!answer.ok && answer.status !== 404) {
          setAnswers((old) => ({
            ...Object.fromEntries(MODES.map((item) => [item.mode, answer])),
            ...Object.fromEntries(Object.entries(old).filter(([, value]) => value.ok)),
          }));
          return;
        }
      }
    }
    askAll();

    return () => {
      current = false;
    };
  }, [from, to, attempt, router]);

  return {
    answers,
    retry: () => {
      setAnswers({});
      setAttempt((n) => n + 1);
    },
  };
}

function Results({
  from,
  to,
  onTrip,
  onHazard,
  onDestination,
  onStart,
}: { from: TripPoint; to: TripPoint } & Pick<
  Props,
  "onTrip" | "onHazard" | "onDestination" | "onStart"
>) {
  // The first ends stay the same for as long as this component lives
  const [ends] = useState({ from, to });
  const { answers, retry } = useTrips(ends.from, ends.to);
  const [mode, setMode] = useState<TripMode>("Car");
  const [tab, setTab] = useState<Tab>("Overview");

  const answer = answers[mode];
  const trip = answer?.ok ? answer.data : null;

  useEffect(() => {
    onTrip(trip);
    return () => onTrip(null);
  }, [trip, onTrip]);

  return (
    <div className="mt-4">
      <div role="group" aria-label="Way of travelling" className="grid grid-cols-5 gap-1 rounded-xl bg-mist p-1">
        {MODES.map((option) => {
          const result = answers[option.mode];
          return (
            <button
              key={option.mode}
              type="button"
              aria-pressed={mode === option.mode}
              onClick={() => setMode(option.mode)}
              className="flex min-h-[74px] flex-col items-center justify-center rounded-lg px-0.5 text-[12px] leading-tight text-body aria-pressed:bg-white aria-pressed:text-brand aria-pressed:shadow-[0_1px_4px_rgb(11_42_29/14%)]"
            >
              <option.Icon size={20} aria-hidden="true" />
              <span className="mt-1">{option.label}</span>
              <span className="mt-0.5 font-semibold">
                {!result ? (
                  <Loader2 size={13} className="animate-spin" aria-label="Loading" />
                ) : result.ok ? (
                  formatMinutes(result.data.minutes)
                ) : (
                  <>
                    <span aria-hidden="true">–</span>
                    <span className="sr-only">Not available</span>
                  </>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-5">
        {!answer && <Loading label="Working out your trip…" />}
        {answer && !answer.ok && (
          <p role="alert" className="text-[14px] text-body">
            {answer.message}{" "}
            {answer.status !== 404 && (
              <button
                type="button"
                onClick={retry}
                className="font-semibold text-brand underline underline-offset-4"
              >
                Try again
              </button>
            )}
          </p>
        )}
        {trip && <Time trip={trip} />}
        {trip && (
          <div className="mt-4 flex gap-2 [&>*]:min-h-12 [&>*]:flex-1">
            <button type="button" onClick={() => onStart(trip, ends.to, false)} className="btn btn-primary">
              <Navigation size={17} aria-hidden="true" />
              Start
            </button>
            <button type="button" onClick={() => onStart(trip, ends.to, true)} className="btn btn-secondary">
              <Play size={16} aria-hidden="true" />
              Preview
            </button>
          </div>
        )}
      </div>

      <div role="group" aria-label="Show" className="mt-5 grid grid-cols-3 gap-1 rounded-xl bg-mist p-1">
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

      <div className="mt-5 space-y-6">
        {tab === "Overview" && (
          <>
            {trip && <Warnings trip={trip} />}
            {trip && <ArrivalWeather trip={trip} to={to} onMore={() => setTab("Weather")} />}
            <Destination to={to} onDestination={onDestination} />
          </>
        )}
        {tab === "Weather" && (
          <>
            {trip && <RouteWeather trip={trip} to={to} />}
            <DestinationWeather to={to} />
          </>
        )}
        {tab === "Roads" &&
          (trip ? (
            <>
              <Hazards trip={trip} onHazard={onHazard} />
              <Roads key={mode} trip={trip} />
            </>
          ) : (
            <p className="text-[14px] text-body">The roads show here once a route is found.</p>
          ))}
        {trip && (
          <p className="text-[12px] text-muted">
            Routes by{" "}
            <a href="https://valhalla.github.io/valhalla/" target="_blank" rel="noreferrer" className="underline underline-offset-2">
              Valhalla
            </a>{" "}
            with OpenStreetMap roads, hosted by FOSSGIS. Weather data by{" "}
            <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className="underline underline-offset-2">
              Open-Meteo.com
            </a>
            .
          </p>
        )}
      </div>
    </div>
  );
}

function Time({ trip }: { trip: Trip }) {
  return (
    <div>
      <p className="text-[28px] font-semibold leading-tight tracking-[-0.03em]">
        {formatMinutes(trip.minutes)}
        <span className="ml-2.5 text-[16px] font-medium tracking-normal text-body">
          {formatDistance(trip.km)}
        </span>
      </p>
      <p className="mt-1 text-[14px] text-body">
        Leave now, arrive about {dayAndTime(trip.arriveAt)}.
      </p>
      <p className="mt-1 text-[13px] text-muted">
        {trip.mode === "Bus"
          ? "This is the time on the road. Add waiting, stops and traffic. Your bus may take other roads, because there are no public bus timetables."
          : "Live traffic is not included, so busy roads will take longer."}
      </p>
    </div>
  );
}

function Warnings({ trip }: { trip: Trip }) {
  const { level, findings } = trip.report;
  const ReportIcon = level === "NoWarning" ? Info : TriangleAlert;
  return (
    <div className={`flex items-start gap-3 rounded-xl px-4 py-3 text-[14px] ${ADVICE_STYLES[level]}`}>
      <ReportIcon size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div>
        <p className="font-semibold">{REPORT_TITLES[level]}</p>
        {findings.length > 0 ? (
          <ul className="mt-1 space-y-1">
            {findings.map(({ text }) => (
              <li key={text} className="leading-snug">
                {text}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-0.5 leading-snug">
            That doesn&apos;t mean the road is safe. Hazards may not be reported yet.
          </p>
        )}
      </div>
    </div>
  );
}

type Stop = Trip["weather"][number];

const isArrival = (trip: Trip, stop: Stop) => stop.atKm > trip.km * 0.95;

function ArrivalWeather({
  trip,
  to,
  onMore,
}: {
  trip: Trip;
  to: TripPoint;
  onMore: () => void;
}) {
  const stop = trip.weather.find((item) => isArrival(trip, item));
  if (!stop) return null;
  const { label, Icon } = CONDITIONS[stop.condition];
  return (
    <button
      type="button"
      onClick={onMore}
      className="flex w-full items-center gap-3.5 border-y border-line py-3 text-left text-[14px]"
    >
      <Icon size={28} strokeWidth={1.7} className="shrink-0 text-brand" aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="block break-words font-semibold">
          {Math.round(stop.temperatureC)}°C when you reach {to.name}
        </span>
        <span className="block text-body">
          {label}
          {stop.rainChance !== null && `, ${stop.rainChance}% chance of rain`}
        </span>
      </span>
      <span className="shrink-0 font-semibold text-brand underline underline-offset-4">
        Full weather
      </span>
    </button>
  );
}

function Destination({
  to,
  onDestination,
}: { to: TripPoint } & Pick<Props, "onDestination">) {
  const named = to.name !== MY_LOCATION && to.name !== "Chosen place";
  return (
    <>
      {named && (
        <section aria-labelledby="destination-heading">
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <h3 id="destination-heading" className="min-w-0 break-words text-[16px]">
              Photos of {to.name}
            </h3>
            <button
              type="button"
              onClick={() => onDestination(to)}
              className="shrink-0 text-[14px] font-semibold text-brand underline underline-offset-4"
            >
              More details
            </button>
          </div>
          <NamedPhotos name={to.name} position={to} />
        </section>
      )}
      <section aria-labelledby="around-heading">
        <h3 id="around-heading" className="mb-3 text-[16px]">
          Known places near the destination
        </h3>
        <PlacePhotos latitude={to.latitude} longitude={to.longitude} />
      </section>
    </>
  );
}

function RouteWeather({ trip, to }: { trip: Trip; to: TripPoint }) {
  return (
    <section aria-labelledby="trip-weather">
      <h3 id="trip-weather" className="text-[16px]">
        Along the way, when you get there
      </h3>
      <ol className="mt-2 divide-y divide-line">
        {trip.weather.map((stop) => {
          const { label, Icon } = CONDITIONS[stop.condition];
          const name =
            stop.atKm === 0
              ? "Start"
              : isArrival(trip, stop)
                ? to.name
                : stop.town
                  ? `Near ${stop.town}`
                  : `After ${Math.round(stop.atKm)} km`;
          const facts = [
            stop.feelsLikeC !== null && `Feels like ${Math.round(stop.feelsLikeC)}°C`,
            stop.rainChance !== null && `${stop.rainChance}% chance of rain`,
            `${stop.rainMm.toFixed(1)} mm rain`,
            stop.windKmh !== null && `Wind ${Math.round(stop.windKmh)} km/h`,
            `Gusts ${Math.round(stop.gustsKmh)} km/h`,
            stop.humidity !== null && `Humidity ${stop.humidity}%`,
            stop.visibilityKm !== null && `Visibility ${stop.visibilityKm.toFixed(1)} km`,
          ].filter((fact) => fact !== false);

          return (
            <li key={stop.atKm} className="py-3 text-[14px]">
              <div className="flex items-center gap-3">
                <Icon size={24} className="shrink-0 text-brand" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{name}</span>
                  <span className="block text-[13px] text-muted">
                    {stop.wholeDay ? `${weekday(stop.time)}, all day` : dayAndTime(stop.time)}
                    {stop.atKm > 0 && `, ${formatDistance(stop.atKm)} in`}
                    {". "}
                    {label}
                  </span>
                </span>
                {stop.level !== "NoWarning" && (
                  <span
                    className={`rounded-md px-2 py-0.5 text-[12px] font-semibold ${ADVICE_STYLES[stop.level]}`}
                  >
                    {stop.level === "Danger" ? "Danger" : "Take care"}
                  </span>
                )}
                <span className="text-[17px] font-semibold">
                  {Math.round(stop.temperatureC)}°
                </span>
              </div>
              <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-0.5 pl-9 text-[13px] text-body">
                {facts.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>
      {trip.weatherIncomplete && (
        <p className="mt-1 text-[13px] text-muted">
          The weather is missing for part of this trip, so a warning may be missing too.
        </p>
      )}
    </section>
  );
}

function DestinationWeather({ to }: { to: TripPoint }) {
  const weather = useWeather(to);
  return (
    <section aria-labelledby="there-heading" className="border-t border-line pt-5">
      <h3 id="there-heading" className="mb-3 break-words text-[16px]">
        {to.name} right now and this week
      </h3>
      <WeatherGate weather={weather}>
        {(data) => (
          <div className="space-y-5">
            <DrivingAdvice driving={data.driving} />
            <WeatherDetails weather={data} />
          </div>
        )}
      </WeatherGate>
    </section>
  );
}

function Hazards({ trip, onHazard }: { trip: Trip } & Pick<Props, "onHazard">) {
  return (
    <section aria-labelledby="trip-hazards">
      <h3 id="trip-hazards" className="text-[16px]">
        Hazards on the way
      </h3>
      {trip.hazards.length === 0 ? (
        <p className="mt-2 text-[14px] text-body">
          No open hazards reported on this route. That doesn&apos;t mean the road is safe.
        </p>
      ) : (
        <ol className="mt-2 divide-y divide-line">
          {trip.hazards.map(({ atKm, hazard }) => (
            <li key={hazard.id}>
              <button
                type="button"
                onClick={() => onHazard(hazard)}
                className="flex w-full items-start gap-3 py-2.5 text-left hover:bg-mist"
              >
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ background: SEVERITY_PIN[hazard.severity].color }}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-semibold">
                    {hazard.category}
                    {hazard.roadName && `, ${hazard.roadName}`}
                  </span>
                  <span className="block text-[13px] text-muted">
                    {hazard.severity}. {STAGE_LABELS[hazard.stage]}
                  </span>
                </span>
                <span className="shrink-0 text-[13px] font-semibold text-body">
                  at {formatDistance(atKm)}
                </span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

/** Photos are only looked up for the main roads, to be kind to the free service. */
const ROADS_WITH_PHOTOS = 4;
const isRoadNumber = (name: string) => /^[A-Z]{1,3}\s?\d+$/.test(name);

function Roads({ trip }: { trip: Trip }) {
  const named = trip.roads.filter(({ name }) => !isRoadNumber(name)).slice(0, ROADS_WITH_PHOTOS);
  return (
    <section aria-labelledby="trip-roads">
      <h3 id="trip-roads" className="text-[16px]">
        Roads you will use
      </h3>
      {trip.roads.length === 0 && (
        <p className="mt-2 text-[14px] text-body">The map has no names for these roads.</p>
      )}
      <ul className="mt-2 divide-y divide-line">
        {trip.roads.map((road) => (
          <li key={road.name} className="py-3">
            <div className="mb-2 flex justify-between gap-4 text-[14px] font-semibold">
              <span className="min-w-0 break-words">{road.name}</span>
              <span className="shrink-0">{formatDistance(road.km)}</span>
            </div>
            {named.includes(road) ? (
              <NamedPhotos name={road.name} position={road} />
            ) : (
              <StreetViewLink position={road} />
            )}
          </li>
        ))}
      </ul>
      {named.length > 0 && (
        <p className="text-[12px] text-muted">
          Road photos are found by name, so check the title. They are not live and may be old.
        </p>
      )}
      <details className="mt-3 text-[14px]">
        <summary className="cursor-pointer font-semibold text-brand">
          All {trip.steps.length} directions
        </summary>
        <ol className="mt-2 list-decimal space-y-1.5 pl-6 text-body">
          {trip.steps.map((step, index) => (
            <li key={index}>
              {step.text}
              {step.km > 0 && <span className="text-muted"> {formatDistance(step.km)}</span>}
            </li>
          ))}
        </ol>
      </details>
    </section>
  );
}
