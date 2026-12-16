"use client";

import { Info, Square, TriangleAlert, Volume2, VolumeX } from "lucide-react";
import { describe } from "@/lib/drive";
import { SEVERITY_PIN, STAGE_LABELS, type MapHazard } from "@/lib/map";
import Panel from "./Panel";
import StillThere from "./StillThere";
import type { Drive } from "./useDrive";

/** Shown before the drive, because nobody should read while driving. */
export function DriveIntro({
  onRoute,
  onStart,
  onClose,
}: {
  onRoute: boolean;
  onStart: () => void;
  onClose: () => void;
}) {
  return (
    <Panel title="Warnings while you drive" onClose={onClose}>
      <p className="mt-3 text-[15px] text-body">
        The map follows you and tells you when a hazard is ahead, for example “Verified
        pothole in 400 metres”.
      </p>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-[14px] text-body marker:text-brand">
        <li>Start it before you drive, and put your phone in a holder.</li>
        <li>Keep this page open. Warnings stop when you lock the phone or leave the page.</li>
        <li>
          {onRoute
            ? "It watches the roads of your planned trip."
            : "It looks straight ahead. Plan a trip first to get warnings around corners too."}
        </li>
        <li>No warning doesn&apos;t mean the road is safe. Not every hazard is reported.</li>
      </ul>
      <button type="button" onClick={onStart} className="btn btn-primary mt-5 w-full">
        Start warnings
      </button>
      <p className="mt-3 text-[13px] text-muted">
        Your position is used while this is on and is not saved.
      </p>
    </Panel>
  );
}

/** Large and calm, so one short look is enough. */
export function DriveDisplay({
  drive: { ahead, paused, announced },
  voice,
  onVoice,
  onStop,
}: {
  drive: Drive;
  voice: boolean;
  onVoice: (on: boolean) => void;
  onStop: () => void;
}) {
  const [next, ...others] = ahead;
  const VoiceIcon = voice ? Volume2 : VolumeX;

  return (
    <>
      <div className="absolute inset-x-3 top-3 z-20 sm:inset-x-auto sm:left-1/2 sm:top-4 sm:w-[520px] sm:-translate-x-1/2">
        {next && !paused ? (
          <div className="flex items-start gap-4 rounded-2xl bg-night p-5 text-white shadow-[0_8px_30px_rgb(11_42_29/40%)]">
            <span
              aria-hidden="true"
              className="grid h-14 w-14 shrink-0 place-items-center rounded-full border-[3px] border-white"
              style={{ background: SEVERITY_PIN[next.hazard.severity].color }}
            >
              <TriangleAlert size={26} />
            </span>
            <div className="min-w-0">
              <p className="text-[24px] font-semibold leading-tight tracking-[-0.02em] sm:text-[28px]">
                {describe(next)}
              </p>
              <p className="mt-1.5 text-[16px] text-white/85">
                {next.hazard.severity} severity
                {next.hazard.stage === "Reported" && ". Not verified"}
                {next.hazard.mayBeFixed && ". Some people say it is fixed"}
                {others.length > 0 && `. ${others.length} more after it`}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 rounded-2xl bg-canvas px-5 py-4 text-[16px] font-semibold shadow-[0_4px_20px_rgb(11_42_29/24%)]">
            <Info size={20} className="shrink-0 text-brand" aria-hidden="true" />
            {paused ?? "No reported hazard close ahead. Keep watching the road."}
          </div>
        )}
      </div>

      <p role="alert" className="sr-only">
        {announced}
      </p>
      <p role="status" className="sr-only">
        {paused}
      </p>

      <div className="absolute inset-x-3 bottom-8 z-20 flex gap-2 sm:inset-x-auto sm:left-1/2 sm:w-[420px] sm:-translate-x-1/2">
        <button
          type="button"
          aria-pressed={voice}
          onClick={() => onVoice(!voice)}
          className="btn min-h-14 flex-1 bg-canvas px-4 text-brand shadow-[0_2px_12px_rgb(11_42_29/30%)]"
        >
          <VoiceIcon size={20} aria-hidden="true" />
          {voice ? "Voice on" : "Voice off"}
        </button>
        <button
          type="button"
          onClick={onStop}
          className="btn btn-primary min-h-14 flex-1 shadow-[0_2px_12px_rgb(11_42_29/30%)]"
        >
          <Square size={17} fill="currentColor" aria-hidden="true" />
          Stop
        </button>
      </div>
    </>
  );
}

/** After the drive, because answering is only safe when you stand still. */
export function DriveSummary({
  passed,
  onSaved,
  onClose,
}: {
  passed: MapHazard[];
  onSaved: () => void;
  onClose: () => void;
}) {
  return (
    <Panel title="What did you see?" onClose={onClose}>
      <p className="mt-3 text-[15px] text-body">
        You drove past {passed.length === 1 ? "this hazard" : "these hazards"}. If you are
        parked, tell other drivers whether {passed.length === 1 ? "it is" : "they are"} still
        there.
      </p>
      <ul className="mt-4 divide-y divide-line border-t border-line">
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
      <button type="button" onClick={onClose} className="btn btn-secondary w-full">
        Done
      </button>
    </Panel>
  );
}
