"use client";

import { useState, type ReactNode } from "react";
import {
  ArrowUp,
  ArrowUpLeft,
  ArrowUpRight,
  ChevronUp,
  CornerUpLeft,
  CornerUpRight,
  Flag,
  Loader2,
  LocateFixed,
  Merge,
  RotateCw,
  Ship,
  Square,
  TriangleAlert,
  Undo2,
  Volume2,
  VolumeX,
  type LucideIcon,
} from "lucide-react";
import { describe, roundMetres } from "@/lib/drive";
import { SEVERITY_PIN, STAGE_LABELS, type MapHazard } from "@/lib/map";
import { averageKmh, toKmh } from "@/lib/navigation";
import { formatDistance } from "@/lib/places";
import { formatMinutes, type TurnKind } from "@/lib/trips";
import Panel from "./Panel";
import SpeedChart from "./SpeedChart";
import StillThere from "./StillThere";
import type { Journey, Live } from "./useNavigation";
import { CONDITIONS, dayAndTime } from "./WeatherSummary";

const TURNS: Record<TurnKind, LucideIcon> = {
  Start: ArrowUp,
  Straight: ArrowUp,
  SlightLeft: ArrowUpLeft,
  Left: CornerUpLeft,
  SharpLeft: CornerUpLeft,
  SlightRight: ArrowUpRight,
  Right: CornerUpRight,
  SharpRight: CornerUpRight,
  UTurn: Undo2,
  Roundabout: RotateCw,
  Merge,
  Ferry: Ship,
  Arrive: Flag,
};

const distance = (metres: number) =>
  metres < 1000 ? `${roundMetres(metres)} m` : formatDistance(metres / 1000);

/** Shown before leaving, because nobody should read while driving. */
export function NavigationIntro({
  journey,
  onStart,
  onClose,
}: {
  journey: Journey;
  onStart: () => void;
  onClose: () => void;
}) {
  return (
    <Panel
      title={journey.to ? "Before you go" : "Drive without a route"}
      subtitle={journey.to ? `To ${journey.to.name}` : undefined}
      onClose={onClose}
    >
      <p className="mt-3 text-[15px] text-body">
        {journey.to
          ? "The arrow moves with you. You hear each turn, and a warning before every reported hazard on your way."
          : "The arrow moves with you, and you hear a warning when a reported hazard is straight ahead. For turns and arrival time, plan a trip first."}
      </p>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-[14px] text-body marker:text-brand">
        <li>Start before you move, and put your phone in a holder.</li>
        <li>Keep this page open. Guidance stops when you lock the phone or leave the page.</li>
        <li>No warning doesn&apos;t mean the road is safe. Not every hazard is reported.</li>
        <li>Road signs and the law always come first.</li>
      </ul>
      <button type="button" onClick={onStart} className="btn btn-primary mt-5 w-full">
        Start
      </button>
      <p className="mt-3 text-[13px] text-muted">
        Your journey is not saved.{" "}
        {journey.to && "If you leave the route, your position is sent to find a new one."}
      </p>
    </Panel>
  );
}

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-lg bg-mist px-3 py-2">
      <dt className="text-[12px] text-body">{label}</dt>
      <dd className="text-[17px] font-semibold leading-snug">{children}</dd>
    </div>
  );
}

function Numbers({ live }: { live: Live }) {
  const { stats } = live;
  return (
    <dl className="grid grid-cols-3 gap-2">
      <Stat label="Travelled">{formatDistance(stats.metres / 1000)}</Stat>
      <Stat label="Moving">{formatMinutes(stats.movingMs / 60_000)}</Stat>
      <Stat label="Stopped">
        {stats.stoppedMs < 30_000 ? "0 min" : formatMinutes(stats.stoppedMs / 60_000)}
      </Stat>
      <Stat label="Average">{Math.round(averageKmh(stats))} km/h</Stat>
      <Stat label="Fastest">{Math.round(stats.topKmh)} km/h</Stat>
      <Stat label="Against plan">
        {live.delay === null
          ? "–"
          : Math.abs(live.delay) < 1
            ? "On time"
            : `${Math.round(Math.abs(live.delay))} min ${live.delay > 0 ? "later" : "earlier"}`}
      </Stat>
    </dl>
  );
}

/** Large and calm, so one short look is enough. */
export function NavigationDisplay({
  live,
  journey,
  voice,
  following,
  onVoice,
  onFollow,
  onStop,
}: {
  live: Live;
  journey: Journey;
  voice: boolean;
  following: boolean;
  onVoice: (on: boolean) => void;
  onFollow: () => void;
  onStop: () => void;
}) {
  const [details, setDetails] = useState(false);
  const { ahead, paused, turn, trip, rerouting } = live;
  const [hazard] = ahead;
  const TurnIcon = turn && TURNS[turn.turn];
  const ThenIcon = turn?.then && TURNS[turn.then.turn];
  const VoiceIcon = voice ? Volume2 : VolumeX;

  let message = paused;
  if (!message && trip && !turn) {
    message =
      rerouting === "failed"
        ? "No new route found yet. We will try again."
        : rerouting === "asking"
          ? "Finding a new route…"
          : "Go to the blue line.";
  }
  if (!message && !trip) message = "Following you. Keep watching the road.";

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between gap-3 p-3 sm:w-[416px] sm:p-4 sm:pr-0 [&_button]:pointer-events-auto">
      <div className="space-y-2">
        <div className="rounded-2xl bg-night p-4 text-white shadow-[0_8px_30px_rgb(11_42_29/40%)]">
          {message || !turn || !TurnIcon ? (
            <p className="flex items-center gap-3 text-[17px] font-semibold">
              {(rerouting === "asking" || !live.me) && (
                <Loader2 size={20} className="shrink-0 animate-spin text-lime" aria-hidden="true" />
              )}
              {message}
            </p>
          ) : (
            <div className="flex items-start gap-4">
              <TurnIcon
                size={46}
                strokeWidth={2.4}
                className="mt-0.5 shrink-0 text-lime"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[28px] font-semibold leading-none tracking-[-0.03em]">
                  {distance(turn.metres)}
                </p>
                <p className="mt-1.5 line-clamp-2 break-words text-[17px] leading-snug">
                  {turn.text}
                </p>
              </div>
              {turn.then && ThenIcon && (
                <p className="flex shrink-0 items-center gap-1 rounded-lg bg-white/12 px-2 py-1 text-[13px] font-semibold">
                  Then
                  <ThenIcon size={16} aria-label={turn.then.text} />
                </p>
              )}
            </div>
          )}
        </div>

        {hazard && !paused && (
          <div className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-[0_6px_24px_rgb(11_42_29/30%)]">
            <span
              aria-hidden="true"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-white"
              style={{ background: SEVERITY_PIN[hazard.hazard.severity].color }}
            >
              <TriangleAlert size={22} />
            </span>
            <div className="min-w-0">
              <p className="text-[18px] font-semibold leading-tight">{describe(hazard)}</p>
              <p className="mt-0.5 text-[14px] text-body">
                {hazard.hazard.severity} severity
                {hazard.hazard.stage === "Reported" && ". Not verified"}
                {hazard.hazard.mayBeFixed && ". Some people say it is fixed"}
                {ahead.length > 1 && `. ${ahead.length - 1} more after it`}
              </p>
            </div>
          </div>
        )}
        <p role="alert" className="sr-only">
          {live.announced}
        </p>
        <p role="status" className="sr-only">
          {message}
        </p>
      </div>

      <div className="flex min-h-0 flex-col items-start gap-2.5">
        {!following && (
          <button
            type="button"
            onClick={onFollow}
            className="btn min-h-12 bg-white px-4 text-brand shadow-[0_2px_12px_rgb(11_42_29/30%)]"
          >
            <LocateFixed size={18} aria-hidden="true" />
            Back to me
          </button>
        )}

        <section
          aria-label="Your trip"
          className="pointer-events-auto flex max-h-[min(60dvh,560px)] w-full min-h-0 flex-col rounded-2xl bg-canvas shadow-[0_6px_30px_rgb(11_42_29/28%)]"
        >
          {journey.preview && (
            <p className="rounded-t-2xl bg-lime px-4 py-1.5 text-[13px] font-semibold text-night">
              Preview. This is not your real position.
            </p>
          )}
          <div className="flex items-center justify-between gap-4 px-4 pt-3.5">
            {live.minutesLeft !== null && live.metresLeft !== null ? (
              <div className="min-w-0">
                <p className="text-[26px] font-semibold leading-none tracking-[-0.03em] text-brand">
                  {formatMinutes(live.minutesLeft)}
                </p>
                <p className="mt-1.5 text-[14px] text-body">
                  {distance(live.metresLeft)}, arrive{" "}
                  {dayAndTime(new Date(live.now + live.minutesLeft * 60_000).toISOString())}
                </p>
              </div>
            ) : (
              <div>
                <p className="text-[26px] font-semibold leading-none tracking-[-0.03em] text-brand">
                  {formatDistance(live.stats.metres / 1000)}
                </p>
                <p className="mt-1.5 text-[14px] text-body">travelled</p>
              </div>
            )}
            <p className="shrink-0 rounded-xl border border-line bg-white px-3 py-1.5 text-center">
              <span className="block text-[24px] font-semibold leading-none tabular-nums">
                {Math.round(toKmh(live.speed))}
              </span>
              <span className="mt-0.5 block text-[11px] text-muted">km/h</span>
            </p>
          </div>

          {trip && live.metresLeft !== null && live.at !== null && (
            <div
              role="progressbar"
              aria-label="Part of the trip done"
              aria-valuenow={Math.round((100 * live.at) / (live.at + live.metresLeft))}
              className="mx-4 mt-3 h-1.5 overflow-hidden rounded-full bg-line"
            >
              <div
                className="h-full rounded-full bg-brand"
                style={{ width: `${(100 * live.at) / (live.at + live.metresLeft)}%` }}
              />
            </div>
          )}

          {details && <Details live={live} />}

          <div className="grid grid-cols-[1fr_auto_1fr] gap-2 p-3">
            <button
              type="button"
              aria-expanded={details}
              onClick={() => setDetails(!details)}
              className="btn btn-secondary min-h-12 px-2"
            >
              <ChevronUp
                size={18}
                aria-hidden="true"
                className={details ? "rotate-180" : undefined}
              />
              {details ? "Less" : "Details"}
            </button>
            <button
              type="button"
              aria-pressed={voice}
              aria-label="Voice"
              title={voice ? "Voice on" : "Voice off"}
              onClick={() => onVoice(!voice)}
              className="btn btn-secondary min-h-12 w-14 px-0"
            >
              <VoiceIcon size={20} aria-hidden="true" />
            </button>
            <button type="button" onClick={onStop} className="btn btn-primary min-h-12 px-2">
              <Square size={15} fill="currentColor" aria-hidden="true" />
              Stop
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

function Details({ live }: { live: Live }) {
  const { trip, at } = live;
  const hazards = trip?.hazards.filter(({ atKm }) => atKm * 1000 > (at ?? 0)) ?? [];
  const weather = trip?.weather.find(({ atKm }) => atKm * 1000 > (at ?? 0));
  const { label, Icon } = weather ? CONDITIONS[weather.condition] : { label: "", Icon: null };
  const isLast = weather === trip?.weather.at(-1);

  return (
    <div className="mt-3 min-h-0 space-y-4 overflow-y-auto overscroll-contain border-t border-line px-4 pt-3.5">
      <Numbers live={live} />
      <SpeedChart stats={live.stats} />
      {trip && (
        <section aria-label="Hazards still ahead">
          <h3 className="text-[14px]">
            {hazards.length === 0
              ? "No more reported hazards on this route"
              : `${hazards.length} reported ${hazards.length === 1 ? "hazard" : "hazards"} still ahead`}
          </h3>
          <ul className="mt-1 divide-y divide-line">
            {hazards.slice(0, 3).map(({ atKm, hazard }) => (
              <li key={hazard.id} className="flex items-center gap-2.5 py-2 text-[14px]">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ background: SEVERITY_PIN[hazard.severity].color }}
                />
                <span className="min-w-0 flex-1 truncate">
                  {hazard.category}. {STAGE_LABELS[hazard.stage]}
                </span>
                <span className="shrink-0 font-semibold">{distance(atKm * 1000 - (at ?? 0))}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {weather && Icon && (
        <p className="flex items-center gap-2.5 border-t border-line pt-3 text-[14px]">
          <Icon size={22} className="shrink-0 text-brand" aria-hidden="true" />
          <span>
            <span className="font-semibold">
              {label}, {Math.round(weather.temperatureC)}°C
            </span>{" "}
            {isLast ? "at your destination" : `in ${distance(weather.atKm * 1000 - (at ?? 0))}`}
            {weather.rainChance !== null && `. ${weather.rainChance}% chance of rain`}
          </span>
        </p>
      )}
    </div>
  );
}

export type Result = { live: Live; journey: Journey; arrived: boolean };

/** After the trip, because answering is only safe when you stand still. */
export function NavigationSummary({
  result: { live, journey, arrived },
  passed,
  onSaved,
  onClose,
}: {
  result: Result;
  passed: MapHazard[];
  onSaved: () => void;
  onClose: () => void;
}) {
  return (
    <Panel
      title={arrived ? "You have arrived" : "Trip summary"}
      subtitle={
        journey.preview
          ? "Preview only. These numbers come from the planned speed, not from a real trip."
          : journey.to?.name
      }
      onClose={onClose}
    >
      <div className="mt-4 space-y-5">
        <Numbers live={live} />
        <SpeedChart stats={live.stats} />

        {!journey.preview && passed.length > 0 && (
          <section aria-labelledby="passed-heading">
            <h3 id="passed-heading" className="text-[17px]">
              Help the next driver
            </h3>
            <p className="mt-1 text-[14px] text-body">
              You passed {passed.length === 1 ? "this hazard" : "these hazards"}. If you are
              parked, say whether {passed.length === 1 ? "it is" : "they are"} still there.
            </p>
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {passed.map((hazard) => (
                <li key={hazard.id} className="py-4">
                  <p className="break-words font-semibold">
                    {hazard.category}
                    {hazard.roadName && `, ${hazard.roadName}`}
                  </p>
                  <p className="mb-2.5 text-[13px] text-muted">
                    {hazard.severity} severity. {STAGE_LABELS[hazard.stage]}.
                  </p>
                  <StillThere hazard={hazard} onSaved={onSaved} />
                </li>
              ))}
            </ul>
          </section>
        )}
        <button type="button" onClick={onClose} className="btn btn-primary w-full">
          Done
        </button>
        {!journey.preview && (
          <p className="text-[13px] text-muted">
            These numbers are not saved. They are gone after you close this.
          </p>
        )}
      </div>
    </Panel>
  );
}
