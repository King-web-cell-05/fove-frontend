"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Route,
  MapPin,
  CheckCircle2,
  Clock,
  ShieldCheck,
} from "lucide-react";
import { sans, serif } from "@/lib/fonts";

const ease = [0.22, 1, 0.36, 1] as const;

type Props = {
  eyebrow: string;
  title: string;
  highlight: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
};

const points = [
  "Submit hazards with photos and GPS location",
  "Track the status of every report you send",
  "Reports are checked by human reviewers",
];

export default function AuthShell({
  eyebrow,
  title,
  highlight,
  subtitle,
  children,
  footer,
}: Props) {
  return (
    <main
      className={`${sans.className} grid min-h-screen bg-[#f6f8f5] lg:grid-cols-2`}
    >
      {/* FORM SIDE */}
      <section className="relative flex flex-col overflow-hidden px-5 py-7 sm:px-10 lg:px-16">
        <div className="pointer-events-none absolute -left-40 -top-40 h-[420px] w-[420px] rounded-full bg-[#dcefd6] opacity-60 blur-[110px]" />

        {/* Top bar */}
        <div className="relative flex items-center justify-between">
          <Link href="/" className="group flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#1d5b40] to-[#123a28] text-[#b7f56a] shadow-[0_8px_18px_-6px_rgba(23,76,53,0.6),inset_0_1px_0_rgba(255,255,255,0.18)] transition duration-300 group-hover:-rotate-3 group-hover:scale-105">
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
            className="group inline-flex items-center gap-2 text-[13px] font-semibold text-[#647268] transition hover:text-[#174c35]"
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
          className="relative mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center py-12"
        >
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#d8e5d4] bg-white/80 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#41664b] shadow-[0_1px_2px_rgba(20,50,30,0.05)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#70b64a]" />
            {eyebrow}
          </span>

          <h1 className="mt-5 text-[clamp(2rem,3.6vw,2.8rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-[#0f1f18]">
            {title}{" "}
            <span
              className={`${serif.className} bg-gradient-to-r from-[#174c35] via-[#2f7a4a] to-[#6db44c] bg-clip-text pr-1 font-normal italic tracking-[-0.01em] text-transparent`}
              style={{ fontSize: "1.1em" }}
            >
              {highlight}
            </span>
          </h1>

          <p className="mt-4 text-[15px] leading-[1.7] text-[#5d6e63]">
            {subtitle}
          </p>

          <div className="mt-8">{children}</div>

          <div className="mt-8 text-center text-[14px] text-[#647268]">
            {footer}
          </div>
        </motion.div>
      </section>

      {/* BRAND SIDE */}
      <aside className="relative hidden overflow-hidden bg-[#0f3626] lg:block">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(rgba(183,245,106,0.16) 1px, transparent 1px)",
            backgroundSize: "26px 26px",
            maskImage:
              "radial-gradient(ellipse 80% 80% at 50% 50%, #000 15%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 80% 80% at 50% 50%, #000 15%, transparent 100%)",
          }}
        />
        <div className="pointer-events-none absolute -left-24 -top-32 h-96 w-96 rounded-full bg-[rgba(183,245,106,0.12)] blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-40 -right-24 h-[460px] w-[460px] rounded-full bg-[rgba(108,187,114,0.22)] blur-[120px]" />
        <div className="pointer-events-none absolute inset-x-16 top-0 h-px bg-gradient-to-r from-transparent via-[rgba(183,245,106,0.45)] to-transparent" />

        <div className="relative flex h-full flex-col justify-between px-14 py-16 xl:px-20">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#b7f56a]">
            <ShieldCheck size={15} />
            Road intelligence platform
          </div>

          <div>
            <h2 className="max-w-[460px] text-[clamp(2rem,3.2vw,3rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-white">
              Every report is a step toward{" "}
              <span
                className={`${serif.className} pr-1 font-normal italic text-[#b7f56a]`}
                style={{ fontSize: "1.1em" }}
              >
                safer roads.
              </span>
            </h2>

            {/* Preview card */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3, ease }}
              className="mt-10 max-w-[420px] rounded-2xl border border-[rgba(255,255,255,0.12)] bg-[rgba(255,255,255,0.06)] p-5 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.5)] backdrop-blur"
            >
              <div className="flex items-center justify-between">
                <p className="text-[13px] font-bold text-white">Report received</p>
                <span className="flex items-center gap-1.5 rounded-full bg-[rgba(229,155,67,0.18)] px-2.5 py-1 text-[10px] font-bold text-[#f0b868]">
                  <Clock size={11} />
                  Pending review
                </span>
              </div>

              <div className="mt-4 flex items-center gap-3 rounded-xl bg-[rgba(255,255,255,0.06)] p-3.5">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-[rgba(220,93,77,0.2)] text-[#f08a7c]">
                  <MapPin size={18} />
                </span>
                <div>
                  <p className="text-[13px] font-semibold text-white">
                    Pothole · Ikorodu Rd
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#9db3a2]">
                    Photo and GPS attached
                  </p>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 text-[11px] font-medium text-[#b7f56a]">
                <CheckCircle2 size={14} />
                Next: reviewer verifies the report
              </div>
            </motion.div>

            <ul className="mt-9 space-y-3.5">
              {points.map((p) => (
                <li
                  key={p}
                  className="flex items-center gap-3 text-[14px] text-[#c1d0c5]"
                >
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[rgba(183,245,106,0.15)] text-[#b7f56a]">
                    <CheckCircle2 size={13} />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </div>

          <p
            className={`${serif.className} text-[1.35rem] italic text-[#9db3a2]`}
          >
            Smarter roads. Safer journeys.
          </p>
        </div>
      </aside>
    </main>
  );
}