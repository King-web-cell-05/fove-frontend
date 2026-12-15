"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Route } from "lucide-react";

const ease = [0.22, 1, 0.36, 1] as const;

export default function CallToAction() {
  return (
    <section
      id="about"
      className="scroll-mt-20 bg-white px-5 py-12 sm:px-8 md:py-16 lg:px-10"
    >
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.7, ease }}
        className="relative mx-auto w-full max-w-[1240px] overflow-hidden rounded-[26px] border border-[#244b37] bg-[#0f3626] px-7 py-11 shadow-[0_30px_65px_-35px_rgba(15,54,38,0.45)] sm:px-10 md:px-12 md:py-14 lg:px-14"
      >
        {/* Dot grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-50"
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

        {/* Background glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-32 h-80 w-80 rounded-full bg-[#b7f56a]/10 blur-[100px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-36 -right-20 h-96 w-96 rounded-full bg-[#6cbb72]/15 blur-[110px]"
        />

        {/* Top highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#b7f56a]/45 to-transparent md:inset-x-14"
        />

        <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-12">
          {/* Text */}
          <div>
            <p className="flex items-center gap-2 font-heading text-[10px] font-bold uppercase tracking-[0.19em] !text-[#b7f56a] sm:text-[11px]">
              <Route size={15} strokeWidth={1.8} aria-hidden="true" />
              Be part of the change
            </p>

            <h2 className="mt-4 max-w-[650px] text-balance font-heading text-[clamp(1.9rem,3.6vw,3rem)] font-bold leading-[1.12] tracking-[-0.045em] !text-white">
              Better road information can lead to{" "}
              <span className="font-semibold italic tracking-[-0.025em] !text-[#b7f56a]">
                better decisions.
              </span>
            </h2>

            <p className="mt-5 max-w-[510px] font-primary text-[14px] leading-[1.8] !text-[#c1d0c5] sm:text-[15px]">
              Join a growing effort to make road conditions more visible,
              understandable and easier to monitor.
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-4 lg:items-end">
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/register"
                className="group inline-flex items-center justify-center gap-3 rounded-xl bg-[#b7f56a] px-6 py-3.5 font-heading text-[12px] font-extrabold tracking-[-0.01em] !text-[#10301f] shadow-[0_12px_28px_-12px_rgba(183,245,106,0.5)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#c8ff83] hover:shadow-[0_16px_32px_-12px_rgba(183,245,106,0.45)]"
              >
                Get started with FOVE
                <ArrowUpRight
                  size={16}
                  aria-hidden="true"
                  className="text-[#10301f] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </Link>

              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/[0.06] px-6 py-3.5 font-heading text-[12px] font-bold !text-white backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-white/35 hover:bg-white/[0.12]"
              >
                See how it works
              </a>
            </div>
          </div>
        </div>

        {/* Bottom accent */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 h-[2px] w-full bg-gradient-to-r from-transparent via-[#b7f56a]/60 to-transparent"
        />
      </motion.div>
    </section>
  );
}