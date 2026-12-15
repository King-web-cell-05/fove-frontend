
"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const ease = [0.22, 1, 0.36, 1] as const;

// Illustrative data only. The panel is labelled "Sample data" on the page.
const reports = [
  {
    title: "Pothole cluster",
    road: "Ikorodu Road",
    severity: "High",
    status: "Verified",
    coords: "6.548° N, 3.366° E",
    color: "#dc5d4d",
    x: 318,
    y: 262,
  },
  {
    title: "Road obstruction",
    road: "Admiralty Way",
    severity: "Moderate",
    status: "Under review",
    coords: "6.447° N, 3.472° E",
    color: "#e59b43",
    x: 520,
    y: 182,
  },
  {
    title: "Damaged road surface",
    road: "Lekki–Epe Expressway",
    severity: "Low",
    status: "Resolved",
    coords: "6.439° N, 3.535° E",
    color: "#7fc389",
    x: 655,
    y: 318,
  },
];

const mainRoad =
  "M-40 330 C 140 250, 300 290, 450 210 S 720 110, 960 170";

const coastRoad =
  "M-40 400 C 200 390, 420 360, 655 318 S 860 280, 960 290";

const minorRoads = [
  "M210 -20 C 240 110, 190 260, 270 580",
  "M520 -20 C 500 120, 560 270, 530 580",
  "M750 -20 C 730 140, 800 300, 770 580",
  "M-40 130 C 160 160, 340 80, 560 110",
  "M360 -20 C 380 60, 330 170, 400 370",
];

function RoadMap({
  selected,
  onSelect,
}: {
  selected: number;
  onSelect: (index: number) => void;
}) {
  return (
    <svg
      viewBox="0 0 900 560"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <rect width="900" height="560" fill="#103a29" />

      {/* Water */}
      <path
        d="M-20 470 C 180 430, 330 500, 520 450 S 780 400, 920 430 L 920 580 L -20 580 Z"
        fill="#0b2a1d"
      />

      <g fill="none" strokeLinecap="round">
        {minorRoads.map((d) => (
          <path
            key={d}
            d={d}
            stroke="#1c4b37"
            strokeWidth="9"
          />
        ))}

        <path
          d={coastRoad}
          stroke="#235641"
          strokeWidth="16"
        />

        <path
          d={mainRoad}
          stroke="#235641"
          strokeWidth="20"
        />

        <path
          d={coastRoad}
          stroke="#4b7f66"
          strokeWidth="1.5"
          strokeDasharray="9 11"
        />

        <motion.path
          d={mainRoad}
          stroke="#b7f56a"
          strokeWidth="2"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{
            duration: 1.8,
            delay: 0.3,
            ease,
          }}
        />
      </g>

      {reports.map((report, index) => (
        <g
          key={report.title}
          onClick={() => onSelect(index)}
          className="cursor-pointer"
        >
          <circle
            cx={report.x}
            cy={report.y}
            r="30"
            fill="transparent"
          />

          <motion.circle
            cx={report.x}
            cy={report.y}
            fill={report.color}
            fillOpacity="0.16"
            stroke={report.color}
            strokeWidth="1.5"
            initial={false}
            animate={{
              r: index === selected ? 27 : 11,
              opacity: index === selected ? 1 : 0,
            }}
            transition={{
              duration: 0.35,
              ease,
            }}
          />

          <circle
            cx={report.x}
            cy={report.y}
            r="9"
            fill={report.color}
            stroke="#fff"
            strokeWidth="2.5"
          />
        </g>
      ))}
    </svg>
  );
}

export default function Hero() {
  const [selected, setSelected] = useState(0);
  const active = reports[selected];

  return (
    <section
      id="home"
      className="pb-20 pt-14 md:pb-28 md:pt-20"
    >
      <div className="wrap">

        {/* Hero introduction */}
        <div className="grid items-end gap-8 lg:grid-cols-[1.45fr_1fr] lg:gap-16">

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease }}
          >
            <div className="mb-6 inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-brand" />

              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand">
                Road intelligence platform
              </span>
            </div>

            <h1 className="text-[clamp(2.75rem,6.6vw,5.5rem)] leading-[1] tracking-[-0.05em]">
              Smarter roads.
              <br />
              <span className="accent-serif text-brand">
                Safer journeys.
              </span>
            </h1>
          </motion.div>

          <motion.div
            className="lg:pb-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.75,
              delay: 0.12,
              ease,
            }}
          >
            <p className="max-w-[460px] text-[17px] leading-[1.7] text-body">
              Report road hazards with a photo and location, follow each
              report through review, and help build a clearer picture of
              the roads you use.
            </p>

            {/* Call-to-action buttons */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/register"
                className="btn btn-primary group"
              >
                Get started

                <ArrowRight
                  size={16}
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              </Link>

              <a
                href="#how-it-works"
                className="btn btn-secondary"
              >
                See how it works
              </a>
            </div>
          </motion.div>
        </div>

        {/* Product preview */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.8,
            delay: 0.1,
            ease,
          }}
          className="mt-12 grid overflow-hidden rounded-2xl border border-line bg-white shadow-[0_40px_80px_-50px_rgba(11,42,29,0.45)] md:mt-16 lg:grid-cols-[1fr_370px]"
        >

          {/* Interactive map */}
          <div className="relative h-[320px] sm:h-[400px] lg:h-[480px]">
            <RoadMap
              selected={selected}
              onSelect={setSelected}
            />

            {/* Selected report information */}
            <div
              aria-live="polite"
              className="absolute bottom-4 left-4 right-4 rounded-xl bg-white p-4 shadow-lg sm:bottom-5 sm:left-5 sm:right-auto sm:w-[290px]"
            >
              <p className="text-[14px] font-semibold tracking-[-0.01em]">
                {active.title}
              </p>

              <p className="mt-0.5 text-[13px] text-muted">
                {active.road}
              </p>

              <dl className="mt-3 flex justify-between gap-4 border-t border-line pt-3 text-[12px]">
                <div>
                  <dt className="text-muted">
                    Status
                  </dt>

                  <dd className="mt-0.5 font-semibold">
                    {active.status}
                  </dd>
                </div>

                <div className="text-right">
                  <dt className="text-muted">
                    Coordinates
                  </dt>

                  <dd className="mt-0.5 font-semibold tabular-nums">
                    {active.coords}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Road reports panel */}
          <div className="flex flex-col border-t border-line lg:border-l lg:border-t-0">

            {/* Panel header */}
            <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6">
              <p className="text-[14px] font-semibold tracking-[-0.01em]">
                Road reports
              </p>

              <span className="rounded-md bg-mist px-2 py-1 text-[11px] font-semibold text-body">
                Sample data
              </span>
            </div>

            {/* Report list */}
            <ul className="flex-1">
              {reports.map((report, index) => (
                <li
                  key={report.title}
                  className="border-b border-line"
                >
                  <button
                    type="button"
                    aria-pressed={index === selected}
                    onClick={() => setSelected(index)}
                    className={`flex w-full items-start gap-3.5 px-5 py-4 text-left transition-colors -outline-offset-2 sm:px-6 lg:py-5 ${
                      index === selected
                        ? "bg-canvas"
                        : "hover:bg-canvas/60"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="mt-[7px] h-2 w-2 shrink-0 rounded-full"
                      style={{
                        backgroundColor: report.color,
                      }}
                    />

                    <span className="min-w-0 flex-1">
                      <span className="block text-[14px] font-semibold tracking-[-0.01em]">
                        {report.title}
                      </span>

                      <span className="mt-0.5 block text-[13px] text-muted">
                        {report.road}
                      </span>
                    </span>

                    <span
                      className="text-[12px] font-semibold text-body"
                    >
                      {report.severity}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            {/* Priority information */}
            <p className="px-5 py-4 text-[12.5px] leading-[1.6] text-muted sm:px-6">
              Priority is a preliminary, rule-based rating. A person
              reviews each report before it is marked as verified.
            </p>
          </div>
        </motion.div>

        {/* Preview disclaimer */}
        <p className="mt-4 text-center text-[10px] tracking-wide text-muted">
          Illustrative interface preview · Not live road monitoring data
        </p>
      </div>
    </section>
  );
}
