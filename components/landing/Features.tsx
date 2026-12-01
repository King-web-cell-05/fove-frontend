"use client";

import { motion } from "framer-motion";
import { Instrument_Serif, Manrope } from "next/font/google";
import {
  Map,
  Camera,
  ChartNoAxesCombined,
  ClipboardCheck,
  BellRing,
  BrainCircuit,
  ArrowUpRight,
} from "lucide-react";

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

const tagStyles = {
  "CORE FEATURE": {
    pill: "bg-[#eaf5e6] text-[#3a7d46]",
    dot: "bg-[#5c9c66]",
  },
  PLANNED: {
    pill: "bg-[#fdf3e4] text-[#b8731f]",
    dot: "bg-[#e59b43]",
  },
  "FUTURE DEVELOPMENT": {
    pill: "bg-[#eef1f4] text-[#5b6877]",
    dot: "bg-[#8a97a6]",
  },
} as const;

type Tag = keyof typeof tagStyles;

const features: {
  icon: typeof Camera;
  title: string;
  description: string;
  tag: Tag;
}[] = [
  {
    icon: Camera,
    title: "Road hazard reporting",
    description:
      "Allow users to submit road condition observations with images, descriptions and location information.",
    tag: "CORE FEATURE",
  },
  {
    icon: Map,
    title: "Geospatial road mapping",
    description:
      "Visualise reported road hazards on an interactive map and understand where issues are occurring.",
    tag: "CORE FEATURE",
  },
  {
    icon: ClipboardCheck,
    title: "Hazard verification",
    description:
      "Give authorised reviewers tools to examine reports, verify observations and update their status.",
    tag: "CORE FEATURE",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Road intelligence",
    description:
      "Organise road condition information into useful summaries, trends and location-based insights.",
    tag: "CORE FEATURE",
  },
  {
    icon: BellRing,
    title: "Updates and notifications",
    description:
      "Keep users informed about the status of submitted reports and relevant platform updates.",
    tag: "PLANNED",
  },
  {
    icon: BrainCircuit,
    title: "AI-assisted analysis",
    description:
      "Explore future computer vision capabilities that can assist with identifying and classifying road hazards.",
    tag: "FUTURE DEVELOPMENT",
  },
];

export default function Features() {
  return (
    <section
      id="features"
      className={`${sans.className} relative scroll-mt-20 overflow-hidden bg-white py-20 md:py-28`}
    >
      {/* Background accents */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(23,76,53,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(23,76,53,0.04) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage:
            "radial-gradient(ellipse 70% 50% at 50% 0%, #000 30%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 70% 50% at 50% 0%, #000 30%, transparent 100%)",
        }}
      />
      <div className="pointer-events-none absolute -right-40 top-10 h-[420px] w-[420px] rounded-full bg-[#e3f1dd] opacity-70 blur-[120px]" />
      <div className="pointer-events-none absolute -left-40 bottom-0 h-[380px] w-[380px] rounded-full bg-[#eaf5e5] opacity-80 blur-[120px]" />

      <div className="relative mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-10">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease }}
          className="mx-auto max-w-[680px] text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#d8e5d4] bg-white/80 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#41664b] shadow-[0_1px_2px_rgba(20,50,30,0.05)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#70b64a]" />
            What FOVE offers
          </span>

          <h2 className="mt-6 text-[clamp(2rem,4.4vw,3.6rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-[#0f1f18]">
            Everything starts with
            <br />
            <span
              className={`${serif.className} bg-gradient-to-r from-[#174c35] via-[#2f7a4a] to-[#6db44c] bg-clip-text pr-1 font-normal italic tracking-[-0.01em] text-transparent`}
              style={{ fontSize: "1.12em" }}
            >
              better information.
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-[560px] text-[16px] leading-[1.75] text-[#5d6e63]">
            FOVE brings road reporting, location intelligence and structured
            road condition monitoring together in one platform.
          </p>
        </motion.div>

        {/* Grid */}
        <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            const tag = tagStyles[feature.tag];

            return (
              <motion.article
                key={feature.title}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, delay: index * 0.07, ease }}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#e3ebe1] bg-[#fbfcfa] p-7 shadow-[0_1px_2px_rgba(20,50,30,0.04)] transition duration-300 hover:-translate-y-1.5 hover:border-[#c9dcc4] hover:bg-white hover:shadow-[0_30px_50px_-28px_rgba(25,61,37,0.3)]"
              >
                {/* Hover glow */}
                <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-[#d6ebcf] opacity-0 blur-3xl transition duration-500 group-hover:opacity-80" />

                {/* Top row */}
                <div className="relative flex items-start justify-between">
                  <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#edf6e9] text-[#397e48] ring-4 ring-white transition duration-300 group-hover:bg-[#174c35] group-hover:text-white group-hover:shadow-[0_10px_20px_-8px_rgba(23,76,53,0.6)]">
                    <Icon size={22} strokeWidth={1.9} />
                  </div>

                  <span
                    className={`${serif.className} text-[2.6rem] leading-none text-[#dbe8d6] transition-colors duration-300 group-hover:text-[#b9d6b0]`}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                {/* Body */}
                <h3 className="relative mt-8 text-[18px] font-bold tracking-tight text-[#14301f]">
                  {feature.title}
                </h3>

                <p className="relative mt-3 flex-1 text-[14px] leading-[1.75] text-[#6b7b70]">
                  {feature.description}
                </p>

                {/* Footer */}
                <div className="relative mt-6 flex items-center justify-between border-t border-[#e7ede6] pt-4">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9.5px] font-extrabold uppercase tracking-[0.12em] ${tag.pill}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${tag.dot}`} />
                    {feature.tag}
                  </span>

                  <span className="grid h-8 w-8 place-items-center rounded-full border border-[#e1e9df] bg-white text-[#8d9b91] transition duration-300 group-hover:border-[#174c35] group-hover:bg-[#174c35] group-hover:text-white">
                    <ArrowUpRight
                      size={15}
                      className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </span>
                </div>

                {/* Bottom accent line */}
                <span className="absolute bottom-0 left-0 h-[2px] w-0 bg-gradient-to-r from-[#174c35] to-[#7cc05a] transition-all duration-500 group-hover:w-full" />
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}