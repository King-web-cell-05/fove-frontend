"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Route } from "lucide-react";
import { sans, serif } from "@/lib/fonts";

const ease = [0.22, 1, 0.36, 1] as const;

type Props = {
  eyebrow: string;
  title: string;
  highlight: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
  /** Compact one-screen layout for longer forms (register) */
  wide?: boolean;
};

const roads = [
  { d: "M-40 760 C 160 640, 320 760, 480 620 S 720 520, 860 560", w: 46 },
  { d: "M120 -40 C 180 220, 90 420, 200 640 S 260 900, 240 1040", w: 30 },
  { d: "M620 -40 C 580 200, 700 380, 600 560 S 520 860, 600 1040", w: 30 },
  { d: "M-40 260 C 200 300, 420 200, 860 300", w: 24 },
];

function BackdropMap() {
  return (
    <svg
      viewBox="0 0 800 1000"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      aria-hidden
    >
      <g fill="none" strokeLinecap="round">
        {roads.map((r) => (
          <path key={r.d} d={r.d} stroke="rgba(183,245,106,0.07)" strokeWidth={r.w} />
        ))}
        {roads.map((r) => (
          <path
            key={`c-${r.d}`}
            d={r.d}
            stroke="rgba(183,245,106,0.22)"
            strokeWidth="1.5"
            strokeDasharray="6 12"
          />
        ))}
      </g>
    </svg>
  );
}

function Pin({
  left,
  top,
  color,
  delay,
}: {
  left: string;
  top: string;
  color: string;
  delay: number;
}) {
  return (
    <span
      className="absolute -translate-x-1/2 -translate-y-1/2"
      style={{ left, top }}
      aria-hidden
    >
      <motion.span
        className="relative block"
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay, type: "spring", stiffness: 260, damping: 16 }}
      >
        <span
          className="absolute -inset-3 animate-ping rounded-full opacity-30"
          style={{ backgroundColor: color }}
        />
        <span
          className="relative block h-3.5 w-3.5 rounded-full border-2 border-[rgba(255,255,255,0.9)]"
          style={{ backgroundColor: color, boxShadow: `0 0 24px ${color}` }}
        />
      </motion.span>
    </span>
  );
}

export default function AuthShell({
  eyebrow,
  title,
  highlight,
  subtitle,
  children,
  footer,
  wide = false,
}: Props) {
  return (
    <main
      className={`${sans.className} grid min-h-screen bg-[#f6f8f5] lg:h-screen lg:overflow-hidden ${
        wide ? "lg:grid-cols-[0.85fr_1fr]" : "lg:grid-cols-[1.08fr_1fr]"
      }`}
    >
      {/* BRAND SIDE (left) */}
      <aside className="relative hidden overflow-hidden bg-[#0a2a1d] lg:order-1 lg:block lg:h-screen">
        <div className="h-full overflow-hidden">
          {/* Backgrounds */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#0f3a28] via-[#0b2e20] to-[#08231a]" />

          <BackdropMap />

          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{
              backgroundImage:
                "radial-gradient(rgba(183,245,106,0.14) 1px, transparent 1px)",
              backgroundSize: "26px 26px",
              maskImage:
                "radial-gradient(ellipse 75% 75% at 50% 45%, #000 10%, transparent 100%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 75% 75% at 50% 45%, #000 10%, transparent 100%)",
            }}
          />

          <div className="pointer-events-none absolute -left-28 -top-32 h-[420px] w-[420px] rounded-full bg-[rgba(183,245,106,0.13)] blur-[110px]" />
          <div className="pointer-events-none absolute -bottom-40 -right-24 h-[480px] w-[480px] rounded-full bg-[rgba(108,187,114,0.24)] blur-[130px]" />
          <div className="pointer-events-none absolute inset-x-14 top-0 h-px bg-gradient-to-r from-transparent via-[rgba(183,245,106,0.5)] to-transparent" />

          {/* Hazard pins */}
          <Pin left="86%" top="16%" color="#e59b43" delay={0.9} />
          <Pin left="90%" top="56%" color="#dc5d4d" delay={1.1} />
          <Pin left="78%" top="88%" color="#5c9c66" delay={1.3} />

          {/* Content */}
          <div className="relative flex h-full flex-col justify-between px-12 py-12 xl:px-20 xl:py-14">
            {/* Top: logo */}
            <Link href="/" className="group flex w-fit items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-[#c6fb82] to-[#a6e65a] text-[#0f3626] shadow-[0_10px_24px_-8px_rgba(183,245,106,0.5),inset_0_1px_0_rgba(255,255,255,0.5)] transition duration-300 group-hover:-rotate-3 group-hover:scale-105">
                <Route size={23} strokeWidth={2.3} />
              </span>
              <span className="leading-none">
                <span className="block text-[22px] font-extrabold tracking-[-0.04em] text-white">
                  FOVE<span className="text-[#b7f56a]">.</span>
                </span>
                <span
                  className={`${serif.className} mt-1 block text-[14px] italic text-[#9db3a2]`}
                >
                  Road Sense
                </span>
              </span>
            </Link>

            {/* Middle: message */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease }}
            >
              <h2 className="max-w-[540px] text-[clamp(2.2rem,3.6vw,3.8rem)] font-semibold leading-[1.03] tracking-[-0.045em] text-white">
                Every report is a step toward{" "}
                <span
                  className={`${serif.className} pr-1 font-normal italic tracking-[-0.01em] text-[#b7f56a]`}
                  style={{ fontSize: "1.12em" }}
                >
                  safer roads.
                </span>
              </h2>

              <p className="mt-6 max-w-[440px] text-[16px] leading-[1.75] text-[#b4c6b8]">
                Document road hazards with photos and location, then follow each
                report from submission to verification.
              </p>
            </motion.div>

            {/* Bottom: one quiet line */}
            <p className="text-[12px] font-medium tracking-wide text-[#7f9686]">
              Photo evidence <span className="mx-2 text-[#b7f56a]">·</span> GPS
              location <span className="mx-2 text-[#b7f56a]">·</span> Human
              verified
            </p>
          </div>
        </div>
      </aside>

      {/* FORM SIDE (right) */}
      <section
        className={`relative flex flex-col overflow-hidden px-5 sm:px-10 lg:order-2 lg:h-screen lg:overflow-y-auto lg:px-10 xl:px-16 ${
          wide ? "py-6 lg:py-5" : "py-7"
        }`}
      >
        <div className="pointer-events-none absolute -right-40 -top-40 h-[420px] w-[420px] rounded-full bg-[#dcefd6] opacity-60 blur-[110px]" />

        {/* Top bar */}
        <div className="relative flex items-center justify-between">
          {/* Logo: mobile only (desktop logo lives on the brand panel) */}
          <Link href="/" className="group flex items-center gap-3 lg:hidden">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#1d5b40] to-[#123a28] text-[#b7f56a] shadow-[0_8px_18px_-6px_rgba(23,76,53,0.6),inset_0_1px_0_rgba(255,255,255,0.18)]">
              <Route size={22} strokeWidth={2.3} />
            </span>
            <span className="leading-none">
              <span className="block text-[21px] font-extrabold tracking-[-0.04em] text-[#0f1f18]">
                FOVE<span className="text-[#5b9b47]">.</span>
              </span>
              <span
                className={`${serif.className} mt-1 block text-[13px] italic text-[#6b7d71]`}
              >
                Road Sense
              </span>
            </span>
          </Link>

          <Link
            href="/"
            className="group ml-auto inline-flex items-center gap-2 text-[13px] font-semibold text-[#647268] transition hover:text-[#174c35]"
          >
            <ArrowLeft
              size={15}
              className="transition-transform duration-300 group-hover:-translate-x-1"
            />
            Back to home
          </Link>
        </div>

        {/* Form area */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease }}
          className={`relative mx-auto flex w-full flex-1 flex-col justify-center ${
            wide ? "max-w-[520px] py-6 lg:py-3" : "max-w-[440px] py-12"
          }`}
        >
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#d8e5d4] bg-white/80 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#41664b] shadow-[0_1px_2px_rgba(20,50,30,0.05)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#70b64a]" />
            {eyebrow}
          </span>

          <h1
            className={`font-semibold leading-[1.08] tracking-[-0.035em] text-[#0f1f18] ${
              wide
                ? "mt-3 text-[clamp(1.75rem,2.6vw,2.3rem)]"
                : "mt-5 text-[clamp(2rem,3.6vw,2.8rem)]"
            }`}
          >
            {title}{" "}
            <span
              className={`${serif.className} bg-gradient-to-r from-[#174c35] via-[#2f7a4a] to-[#6db44c] bg-clip-text pr-1 font-normal italic tracking-[-0.01em] text-transparent`}
              style={{ fontSize: "1.1em" }}
            >
              {highlight}
            </span>
          </h1>

          <p
            className={`text-[#5d6e63] ${
              wide ? "mt-2 text-[14px] leading-[1.6]" : "mt-4 text-[15px] leading-[1.7]"
            }`}
          >
            {subtitle}
          </p>

          <div className={wide ? "mt-5" : "mt-8"}>{children}</div>

          <div
            className={`text-center text-[14px] text-[#647268] ${
              wide ? "mt-5" : "mt-8"
            }`}
          >
            {footer}
          </div>
        </motion.div>
      </section>
    </main>
  );
}