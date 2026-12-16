"use client";

import { useState, type PointerEvent } from "react";
import { averageKmh, type Stats } from "@/lib/navigation";
import { formatMinutes } from "@/lib/trips";

const WIDTH = 340;
const HEIGHT = 104;
/** Keeps the numbers beside the line */
const LEFT = 24;
const TOP = 10;
const BOTTOM = 86;

/** Speed during the trip. One line, so it needs no legend. */
export default function SpeedChart({ stats }: { stats: Stats }) {
  const [chosen, setChosen] = useState<number | null>(null);
  const { samples } = stats;
  if (samples.length < 4) {
    return <p className="text-[13px] text-muted">The chart appears once you have moved a little.</p>;
  }

  const end = samples[samples.length - 1].ms;
  const average = averageKmh(stats);
  // A round number above the fastest moment
  const max = Math.max(10, Math.ceil(Math.max(...samples.map(({ kmh }) => kmh)) / 20) * 20);
  const x = (ms: number) => LEFT + (ms / end) * (WIDTH - LEFT);
  const y = (kmh: number) => BOTTOM - (kmh / max) * (BOTTOM - TOP);
  const line = samples
    .map(({ ms, kmh }, i) => `${i ? "L" : "M"}${x(ms).toFixed(1)} ${y(kmh).toFixed(1)}`)
    .join("");
  const shown = chosen === null ? null : samples[Math.min(chosen, samples.length - 1)];

  function onMove(event: PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const ms = (((event.clientX - box.left) / box.width) * WIDTH - LEFT) * (end / (WIDTH - LEFT));
    let best = 0;
    samples.forEach((sample, i) => {
      if (Math.abs(sample.ms - ms) < Math.abs(samples[best].ms - ms)) best = i;
    });
    setChosen(best);
  }

  return (
    <figure>
      <figcaption className="flex items-baseline justify-between gap-3 text-[14px] font-semibold">
        Speed, km/h
        <span className="text-[13px] font-normal text-body">
          {shown
            ? `After ${formatMinutes(shown.ms / 60_000)}: ${Math.round(shown.kmh)} km/h`
            : `Average ${Math.round(average)} km/h`}
        </span>
      </figcaption>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`Speed over ${formatMinutes(end / 60_000)}. Average ${Math.round(average)}, fastest ${Math.round(stats.topKmh)} km/h.`}
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => setChosen(null)}
        className="mt-2 block w-full touch-pan-y"
      >
        {[max, max / 2, 0].map((kmh) => (
          <g key={kmh}>
            <line x1={LEFT} x2={WIDTH} y1={y(kmh)} y2={y(kmh)} stroke="#dce4da" />
            {kmh > 0 && (
              <text x="0" y={y(kmh) + 4} fontSize="10" fill="#66756b">
                {kmh}
              </text>
            )}
          </g>
        ))}
        <path d={`${line}L${WIDTH} ${BOTTOM}L${x(samples[0].ms)} ${BOTTOM}Z`} fill="#174c35" opacity="0.1" />
        <path d={line} fill="none" stroke="#174c35" strokeWidth="2" strokeLinejoin="round" />
        {shown && (
          <g>
            <line x1={x(shown.ms)} x2={x(shown.ms)} y1={TOP} y2={BOTTOM} stroke="#66756b" />
            <circle
              cx={x(shown.ms)}
              cy={y(shown.kmh)}
              r="4.5"
              fill="#174c35"
              stroke="#fff"
              strokeWidth="2"
            />
          </g>
        )}
        <text x={LEFT} y={HEIGHT - 3} fontSize="10" fill="#66756b">
          Start
        </text>
        <text x={WIDTH} y={HEIGHT - 3} fontSize="10" fill="#66756b" textAnchor="end">
          {formatMinutes(end / 60_000)}
        </text>
      </svg>
    </figure>
  );
}
