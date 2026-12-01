"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Instrument_Serif, Manrope } from "next/font/google";
import { ArrowUpRight, Route, ShieldCheck } from "lucide-react";

const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

const sans = Manrope({
  subsets: ["latin"],
  display: "swap",
});

const ease = [0.22, 1, 0.36, 1] as const;

export default function CallToAction() {
  return (
    <section
      id="about"
      className={`${sans.className} scroll-mt-20 bg-white px-5 py-16 sm:px-8 md:py-20 lg:px-10`}
    >
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.7, ease }}
        className="relative mx-auto w-full max-w-[1240px] overflow-hidden rounded-[30px] bg-[#0f3626] px-7 py-14 shadow-[0_44px_80px_-40px_rgba(15,54,38,0.55)] ring-1 ring-[rgba(255,255,255,0.08)] md:px-14 md:py-16"
      >
        {/* Dot grid */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(rgba(183,245,106,0.16) 1px, transparent 1px)",
            backgroundSize: "26px 26px",
            maskImage:
              "radial-gradient(ellipse 80% 90% at 80% 50%, #000 10%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 80% 90% at 80% 50%, #000 10%, transparent 100%)",
          }}
        />

        {/* Glows */}
        <div className="pointer-events-none absolute -left-24 -top-32 h-80 w-80 rounded-full bg-[rgba(183,245,106,0.13)] blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-36 -right-20 h-96 w-96 rounded-full bg-[rgba(108,187,114,0.2)] blur-[110px]" />

        {/* Top highlight */}
        <div className="pointer-events-none absolute inset-x-14 top-0 h-px bg-gradient-to-r from-transparent via-[rgba(183,245,106,0.45)] to-transparent" />

        <div className="relative grid items-center gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
          {/* Text */}
          <div>
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#b7f56a]">
              <Route size={15} />
              Be part of the change
            </p>

            <h2 className="mt-4 text-[clamp(1.9rem,3.6vw,3rem)] font-semibold leading-[1.1] tracking-[-0.035em] text-white">
              Better road information can lead to{" "}
              <span
                className={`${serif.className} pr-1 font-normal italic tracking-[-0.01em] text-[#b7f56a]`}
                style={{ fontSize: "1.1em" }}
              >
                better decisions.
              </span>
            </h2>

            <p className="mt-5 max-w-[520px] text-[16px] leading-[1.75] text-[#c1d0c5]">
              Join a growing effort to make road conditions more visible,
              understandable and easier to monitor.
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-5 lg:items-end">
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/register"
                className="group inline-flex items-center justify-center gap-3 rounded-xl bg-[#b7f56a] px-7 py-4 text-sm font-bold tracking-wide text-[#10301f] shadow-[0_16px_34px_-12px_rgba(183,245,106,0.6),inset_0_1px_0_rgba(255,255,255,0.4)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#c8ff83]"
              >
                Get started with FOVE
                <ArrowUpRight
                  size={17}
                  className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </Link>

              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center rounded-xl border border-[rgba(255,255,255,0.18)] bg-[rgba(255,255,255,0.06)] px-7 py-4 text-sm font-semibold tracking-wide text-white backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-[rgba(255,255,255,0.35)] hover:bg-[rgba(255,255,255,0.12)]"
              >
                See how it works
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#c1d0c5]">
              <span className="flex items-center gap-1.5">
                <ShieldCheck size={15} className="text-[#b7f56a]" />
                Community participation
              </span>
              <span className="flex items-center gap-1.5">
                <Route size={15} className="text-[#b7f56a]" />
                Smarter road monitoring
              </span>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}