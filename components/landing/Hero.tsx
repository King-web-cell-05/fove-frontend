
"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Navigation,
  Clock,
  Activity,
} from "lucide-react";

const ease = [0.22, 1, 0.36, 1] as const;

const container: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.09,
      delayChildren: 0.05,
    },
  },
};

const item: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.75, ease },
  },
};

const stats = [
  { value: "24/7", label: "Live monitoring" },
  { value: "3-TIER", label: "Priority system" },
  { value: "GEO", label: "Tagged reports" },
];

const feed = [
  {
    title: "Pothole cluster",
    meta: "Ikorodu Rd · 2 min ago",
    dot: "bg-[#dc5d4d]",
    tag: "High",
    tagStyle: "bg-[#fdecea] text-[#c24535]",
  },
  {
    title: "Broken streetlight",
    meta: "Admiralty Way · 14 min ago",
    dot: "bg-[#e59b43]",
    tag: "Moderate",
    tagStyle: "bg-[#fdf3e4] text-[#b8731f]",
  },
  {
    title: "Surface cleared",
    meta: "Lekki–Epe Expressway · 1 hr ago",
    dot: "bg-[#5c9c66]",
    tag: "Resolved",
    tagStyle: "bg-[#eaf5ec] text-[#3f7d4b]",
  },
];

function Pin({
  style,
  color,
  icon,
  delay = 0,
}: {
  style: React.CSSProperties;
  color: string;
  icon: React.ReactNode;
  delay?: number;
}) {
  return (
    <motion.div
      className="absolute -translate-x-1/2 -translate-y-1/2"
      style={style}
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        delay: 0.9 + delay,
        type: "spring",
        stiffness: 260,
        damping: 16,
      }}
    >
      <span
        className="absolute -inset-2 animate-ping rounded-full opacity-25"
        style={{ backgroundColor: color }}
      />
      <span
        className="absolute -inset-3 rounded-full opacity-15"
        style={{ backgroundColor: color }}
      />
      <span
        className="relative grid h-9 w-9 place-items-center rounded-full border-[2.5px] border-white text-white shadow-lg"
        style={{ backgroundColor: color }}
      >
        {icon}
      </span>
    </motion.div>
  );
}

function RoadMap() {
  return (
    <svg
      viewBox="0 0 600 340"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      aria-hidden
    >
      <defs>
        <pattern
          id="fove-dots"
          width="22"
          height="22"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="1.2" cy="1.2" r="1" fill="#cfdccb" />
        </pattern>

        <linearGradient id="fove-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f4f8f2" />
          <stop offset="100%" stopColor="#e9f1e6" />
        </linearGradient>
      </defs>

      <rect width="600" height="340" fill="url(#fove-fade)" />
      <rect width="600" height="340" fill="url(#fove-dots)" opacity="0.6" />

      {/* Water */}
      <path
        d="M-20 290 C 120 250, 220 330, 340 300 S 560 260, 640 300 L 640 360 L -20 360 Z"
        fill="#dcebf0"
      />

      {/* Park */}
      <path
        d="M380 30 C 450 10, 540 40, 560 100 C 575 150, 500 170, 440 150 C 380 130, 340 70, 380 30 Z"
        fill="#d9ead2"
      />

      {/* Buildings */}
      <g fill="#ffffff" opacity="0.65">
        <rect x="40" y="40" width="90" height="56" rx="8" />
        <rect x="150" y="30" width="70" height="70" rx="8" />
        <rect x="60" y="130" width="100" height="60" rx="8" />
        <rect x="200" y="140" width="80" height="52" rx="8" />
        <rect x="300" y="190" width="90" height="50" rx="8" />
        <rect x="430" y="200" width="110" height="46" rx="8" />
      </g>

      {/* Road casing */}
      <g fill="none" stroke="#d3ded0" strokeLinecap="round">
        <path
          d="M-20 210 C 120 160, 240 200, 360 140 S 560 80, 640 110"
          strokeWidth="24"
        />
        <path d="M170 -10 C 190 80, 150 180, 210 360" strokeWidth="16" />
        <path d="M430 -10 C 410 90, 470 200, 440 360" strokeWidth="16" />
        <path d="M-20 90 C 120 110, 260 60, 400 90" strokeWidth="12" />
        <path d="M-20 270 C 140 240, 300 260, 640 220" strokeWidth="12" />
      </g>

      {/* Road surfaces */}
      <g fill="none" stroke="#ffffff" strokeLinecap="round">
        <path
          d="M-20 210 C 120 160, 240 200, 360 140 S 560 80, 640 110"
          strokeWidth="19"
        />
        <path d="M170 -10 C 190 80, 150 180, 210 360" strokeWidth="11" />
        <path d="M430 -10 C 410 90, 470 200, 440 360" strokeWidth="11" />
        <path d="M-20 90 C 120 110, 260 60, 400 90" strokeWidth="8" />
        <path d="M-20 270 C 140 240, 300 260, 640 220" strokeWidth="8" />
      </g>

      {/* Main road centre line */}
      <path
        d="M-20 210 C 120 160, 240 200, 360 140 S 560 80, 640 110"
        fill="none"
        stroke="#e4ece1"
        strokeWidth="1.5"
        strokeDasharray="8 8"
      />
    </svg>
  );
}

export default function Hero() {
  const reduce = useReducedMotion();

  const float = (y: number, d: number, delay = 0) =>
    reduce
      ? {}
      : {
          animate: { y: [0, y, 0] },
          transition: {
            duration: d,
            repeat: Infinity,
            ease: "easeInOut" as const,
            delay,
          },
        };

  return (
    <section
      id="home"
      className="relative isolate overflow-hidden bg-[#f6f8f5] pb-28 pt-20 md:pb-36 md:pt-28"
    >
      {/* Background */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(23,76,53,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(23,76,53,0.05) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage:
            "radial-gradient(ellipse 75% 65% at 50% 35%, #000 35%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 75% 65% at 50% 35%, #000 35%, transparent 100%)",
        }}
      />

      <div className="pointer-events-none absolute -right-40 -top-24 -z-10 h-[560px] w-[560px] rounded-full bg-[#cfe8c8] opacity-60 blur-[120px]" />

      <div className="pointer-events-none absolute -left-48 bottom-[-80px] -z-10 h-[440px] w-[440px] rounded-full bg-[#e0f0da] opacity-80 blur-[120px]" />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-32 bg-gradient-to-t from-white/70 to-transparent" />

      <div className="mx-auto grid w-full max-w-[1240px] items-center gap-20 px-5 sm:px-8 lg:grid-cols-[1.02fr_1fr] lg:gap-14 lg:px-10">

        {/* LEFT CONTENT */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="relative z-10"
        >
          {/* Announcement */}
          <motion.div
            variants={item}
            className="mb-8 inline-flex items-center gap-2.5 rounded-full border border-[#d8e5d4] bg-white/80 py-1.5 pl-1.5 pr-4 shadow-[0_1px_2px_rgba(20,50,30,0.05)] backdrop-blur"
          >
            <span className="rounded-full bg-[#174c35] px-2.5 py-1 font-heading text-[10px] font-extrabold uppercase tracking-[0.12em] text-white">
              New
            </span>

            <span className="font-heading text-[13px] font-bold tracking-[-0.025em] text-[#3d5f49]">
              Introducing FOVE Road Sense
            </span>
          </motion.div>

          {/* Hero heading */}
          <motion.h1
            variants={item}
            className="font-heading max-w-[640px] text-[clamp(2.8rem,5.5vw,5rem)] font-extrabold leading-[1.02] tracking-[-0.065em] text-[#0f1f18]"
          >
            Smarter roads.
            <br />

            <span className="bg-gradient-to-r from-[#174c35] via-[#2f7a4a] to-[#6db44c] bg-clip-text font-heading font-semibold tracking-[-0.065em] text-transparent">
              Safer journeys.
            </span>
          </motion.h1>

          {/* Description */}
          <motion.p
            variants={item}
            className="mt-8 max-w-[500px] font-primary text-[17px] font-normal leading-[1.85] text-[#5d6e63] sm:text-[18px]"
          >
            Report hazards, monitor road conditions and turn location-based
            observations into clear, actionable road intelligence for your
            community.
          </motion.p>

          {/* Actions */}
          <motion.div
            variants={item}
            className="mt-10 flex flex-col gap-3 sm:flex-row"
          >
            <Link
              href="/register"
              className="group inline-flex items-center justify-center gap-3 rounded-xl bg-[#174c35] px-7 py-4 font-heading text-sm font-bold tracking-[-0.015em] text-white shadow-[0_14px_30px_-10px_rgba(23,76,53,0.6),inset_0_1px_0_rgba(255,255,255,0.12)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#12402d]"
            >
              Get started free

              <ArrowRight
                size={17}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>

            <a
              href="#how-it-works"
              className="group inline-flex items-center justify-center gap-2 rounded-xl border border-[#d6e1d6] bg-white/80 px-7 py-4 font-heading text-sm font-bold tracking-[-0.015em] text-[#234c36] backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-[#a9c9a5] hover:bg-white"
            >
              See how it works

              <ArrowUpRight
                size={16}
                className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
          </motion.div>

          {/* Trust indicators */}
          <motion.div
            variants={item}
            className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3"
          >
            <div className="flex items-center gap-2 font-primary text-[13px] font-semibold text-[#56675c]">
              <ShieldCheck size={17} className="text-[#4f9a45]" />
              Community-driven reporting
            </div>

            <div className="flex items-center gap-2 font-primary text-[13px] font-semibold text-[#56675c]">
              <MapPin size={17} className="text-[#4f9a45]" />
              Location-based insights
            </div>
          </motion.div>

          {/* Statistics */}
          <motion.div
            variants={item}
            className="mt-10 grid max-w-[520px] grid-cols-3 border-t border-[#e0e8df] pt-8"
          >
            {stats.map((s, i) => (
              <div
                key={s.label}
                className={
                  i === 0
                    ? "pr-5"
                    : "border-l border-[#e0e8df] px-5"
                }
              >
                <p className="font-data text-[1.8rem] font-bold leading-none tracking-[-0.07em] text-[#14301f] sm:text-[2rem]">
                  {s.value}
                </p>

                <p className="mt-2 font-heading text-[10px] font-bold uppercase tracking-[0.08em] text-[#7b8b80] sm:text-[11px]">
                  {s.label}
                </p>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* RIGHT CONTENT */}
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.2, ease }}
          className="relative mx-auto w-full max-w-[600px]"
        >
          <div className="absolute -inset-6 rounded-[44px] bg-gradient-to-br from-[#cfe8c8] via-[#e8f3e3] to-transparent opacity-70 blur-2xl" />

          <div className="relative rounded-[28px] border border-white bg-white/90 p-3.5 shadow-[0_50px_90px_-35px_rgba(25,61,37,0.4)] ring-1 ring-[#dde7da] backdrop-blur sm:p-4">

            {/* Preview header */}
            <div className="flex items-center justify-between gap-3 px-1.5 pb-3.5 pt-1">
              <div className="flex items-center gap-3.5">
                <div className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ec7b6e]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#f0c05a]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#79c27a]" />
                </div>

                <div>
                  <p className="font-heading text-sm font-bold leading-none tracking-[-0.035em] text-[#1a3023]">
                    Road intelligence
                  </p>

                  <p className="mt-1.5 font-primary text-[11px] text-[#829087]">
                    Example monitoring interface
                  </p>
                </div>
              </div>

              <span className="flex items-center gap-2 rounded-full bg-[#eff8ed] px-3 py-1.5 font-data text-[9px] font-bold tracking-wide text-[#3b804b]">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#68b45b] opacity-70" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#68b45b]" />
                </span>

                LIVE PREVIEW
              </span>
            </div>

            {/* Map */}
            <div className="relative h-[290px] overflow-hidden rounded-2xl ring-1 ring-[#e0e9dd] sm:h-[340px]">
              <RoadMap />

              <div className="absolute left-3 top-3 rounded-xl border border-white/80 bg-white/90 px-3 py-2 shadow-sm backdrop-blur">
                <p className="font-data text-[9px] font-bold tracking-[0.08em] text-[#829087]">
                  MONITORING AREA
                </p>

                <p className="mt-0.5 font-heading text-xs font-bold text-[#234c36]">
                  Road network
                </p>
              </div>

              <Pin
                style={{ left: "27%", top: "38%" }}
                color="#e59b43"
                icon={<AlertTriangle size={15} />}
              />

              <Pin
                style={{ left: "66%", top: "40%" }}
                color="#dc5d4d"
                icon={<AlertTriangle size={15} />}
                delay={0.15}
              />

              <Pin
                style={{ left: "74%", top: "17%" }}
                color="#5c9c66"
                icon={<CheckCircle2 size={15} />}
                delay={0.3}
              />

              {/* Map legend */}
              <div className="absolute bottom-3 left-3 rounded-xl border border-white/80 bg-white/95 p-3 shadow-md backdrop-blur">
                <p className="mb-2 font-data text-[9px] font-bold tracking-[0.08em] text-[#829087]">
                  MAP LEGEND
                </p>

                <div className="flex flex-col gap-1.5">
                  {(
                    [
                      ["bg-[#dc5d4d]", "High priority"],
                      ["bg-[#e59b43]", "Moderate priority"],
                      ["bg-[#5c9c66]", "Low priority"],
                    ] as const
                  ).map(([c, t]) => (
                    <span
                      key={t}
                      className="flex items-center gap-2 font-primary text-[10px] font-semibold text-[#526157]"
                    >
                      <span className={`h-2 w-2 rounded-full ${c}`} />
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Map label */}
              <div className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-lg bg-[#174c35] px-3 py-2 font-data text-[9px] font-bold tracking-wide text-white shadow-lg">
                <Navigation size={11} />
                FOVE MAP PREVIEW
              </div>
            </div>

            {/* Activity feed */}
            <div className="mt-3 space-y-2">
              {feed.map((f, i) => (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    delay: 1.1 + i * 0.12,
                    duration: 0.5,
                    ease,
                  }}
                  className="flex items-center justify-between gap-3 rounded-xl bg-[#f5f8f4] px-3.5 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${f.dot}`} />

                    <div>
                      <p className="font-heading text-[13px] font-bold leading-none tracking-[-0.025em] text-[#1a3023]">
                        {f.title}
                      </p>

                      <p className="mt-1.5 flex items-center gap-1 font-primary text-[10px] text-[#829087]">
                        <Clock size={10} />
                        {f.meta}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-1 font-heading text-[10px] font-bold ${f.tagStyle}`}
                  >
                    {f.tag}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Floating notification */}
          <motion.div
            {...float(7, 6, 0.4)}
            className="absolute -top-5 right-6 hidden items-center gap-2.5 rounded-2xl border border-white bg-white/95 px-3.5 py-2.5 shadow-xl ring-1 ring-[#e5ebe5] backdrop-blur md:flex"
          >
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#fdecea] text-[#dc5d4d]">
              <Activity size={16} />
            </span>

            <div>
              <p className="font-heading text-[11px] font-bold tracking-[-0.02em] text-[#1a3023]">
                New hazard reported
              </p>

              <p className="font-primary text-[10px] text-[#829087]">
                Just now
              </p>
            </div>
          </motion.div>

          {/* Floating trust card */}
          <motion.div
            {...float(-7, 5)}
            className="absolute -bottom-12 right-8 hidden items-center gap-3 rounded-2xl border border-white bg-white/95 p-3.5 shadow-xl ring-1 ring-[#e5ebe5] backdrop-blur sm:flex"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#eef7e9] text-[#4e9449]">
              <ShieldCheck size={21} />
            </span>

            <div>
              <p className="font-heading text-xs font-bold tracking-[-0.025em] text-[#1a3023]">
                Built for safer roads
              </p>

              <p className="mt-0.5 font-primary text-[10px] text-[#829087]">
                Insight begins with awareness
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
