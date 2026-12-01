"use client";

import { useRef } from "react";
import {
  motion,
  useScroll,
  useSpring,
  type Variants,
} from "framer-motion";
import { Instrument_Serif, Manrope } from "next/font/google";
import {
  Camera,
  MapPin,
  ClipboardCheck,
  ChartNoAxesCombined,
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

const steps = [
  {
    number: "01",
    icon: Camera,
    title: "Report a road issue",
    description:
      "A user submits an observation, adds a description and attaches a photograph of the road condition.",
  },
  {
    number: "02",
    icon: MapPin,
    title: "Capture its location",
    description:
      "The observation is associated with geographical coordinates so it can be placed on the road map.",
  },
  {
    number: "03",
    icon: ClipboardCheck,
    title: "Review and verify",
    description:
      "The report can be reviewed by authorised personnel before being marked as verified.",
  },
  {
    number: "04",
    icon: ChartNoAxesCombined,
    title: "Generate useful insights",
    description:
      "Structured observations can support monitoring, reporting and better-informed road safety decisions.",
  },
];

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
};

export default function HowItWorks() {
  const timelineRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 65%", "end 60%"],
  });

  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    mass: 0.4,
  });

  return (
    <section
      id="how-it-works"
      className={`${sans.className} relative scroll-mt-20 overflow-hidden bg-[#f3f7f1] py-20 md:py-28`}
    >
      {/* Background accents */}
      <div className="pointer-events-none absolute -left-40 top-20 h-[420px] w-[420px] rounded-full bg-[#dcefd6] opacity-70 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 bottom-10 h-[380px] w-[380px] rounded-full bg-[#e6f3e0] opacity-80 blur-[120px]" />

      <div className="relative mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-10">
        <div className="grid items-start gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          {/* LEFT */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.3 }}
            className="lg:sticky lg:top-32"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#d8e5d4] bg-white/80 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#41664b] shadow-[0_1px_2px_rgba(20,50,30,0.05)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#70b64a]" />
              The process
            </span>

            <h2 className="mt-6 text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-[#0f1f18]">
              From road observation to
              <br />
              <span
                className={`${serif.className} bg-gradient-to-r from-[#174c35] via-[#2f7a4a] to-[#6db44c] bg-clip-text pr-1 font-normal italic tracking-[-0.01em] text-transparent`}
                style={{ fontSize: "1.12em" }}
              >
                useful intelligence.
              </span>
            </h2>

            <p className="mt-6 max-w-[430px] text-[16px] leading-[1.75] text-[#5d6e63]">
              FOVE creates a structured process for collecting, locating,
              reviewing and understanding road condition information.
            </p>

            <div className="mt-9 inline-flex items-center gap-3.5 rounded-2xl border border-white bg-white/90 py-3.5 pl-3.5 pr-6 shadow-[0_20px_40px_-24px_rgba(25,61,37,0.3)] ring-1 ring-[#dfe8dc] backdrop-blur">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-[#1d5b40] to-[#123a28] text-[#b7f56a] shadow-[0_8px_18px_-6px_rgba(23,76,53,0.6),inset_0_1px_0_rgba(255,255,255,0.18)]">
                <MapPin size={20} />
              </span>
              <div>
                <p className="text-[13px] font-bold text-[#1a3023]">
                  Location matters
                </p>
                <p className="mt-1 text-[11px] text-[#829087]">
                  Every report has a geographical context
                </p>
              </div>
            </div>
          </motion.div>

          {/* RIGHT: timeline */}
          <div ref={timelineRef} className="relative">
            {/* Track */}
            <div
              aria-hidden
              className="absolute bottom-6 left-6 top-6 w-[2px] -translate-x-1/2 rounded-full bg-[#d3e2cf]"
            />
            {/* Progress fill */}
            <motion.div
              aria-hidden
              style={{ scaleY: progress }}
              className="absolute bottom-6 left-6 top-6 w-[2px] origin-top -translate-x-1/2 rounded-full bg-gradient-to-b from-[#174c35] via-[#3f8a4f] to-[#7cc05a]"
            />

            <div className="flex flex-col gap-6">
              {steps.map((step, index) => {
                const Icon = step.icon;

                return (
                  <motion.div
                    key={step.number}
                    initial={{ opacity: 0, y: 26 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.65, delay: index * 0.05, ease }}
                    className="relative flex items-start gap-5 sm:gap-7"
                  >
                    {/* Node */}
                    <div className="relative z-10 grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#1d5b40] to-[#123a28] text-[#b7f56a] shadow-[0_10px_20px_-8px_rgba(23,76,53,0.6),inset_0_1px_0_rgba(255,255,255,0.18)] ring-[6px] ring-[#f3f7f1]">
                      <Icon size={21} />
                    </div>

                    {/* Card */}
                    <div className="group relative flex-1 overflow-hidden rounded-2xl border border-[#e0e9dd] bg-white p-6 shadow-[0_1px_2px_rgba(20,50,30,0.04)] transition duration-300 hover:-translate-y-1 hover:border-[#c9dcc4] hover:shadow-[0_30px_50px_-28px_rgba(25,61,37,0.3)] sm:p-7">
                      <div className="pointer-events-none absolute -right-14 -top-14 h-40 w-40 rounded-full bg-[#d6ebcf] opacity-0 blur-3xl transition duration-500 group-hover:opacity-70" />

                      <div className="relative flex items-start justify-between gap-4">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eaf5e6] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#3a7d46]">
                          Step {step.number}
                        </span>

                        <span
                          className={`${serif.className} -mt-1 text-[2.8rem] leading-none text-[#dbe8d6] transition-colors duration-300 group-hover:text-[#b9d6b0]`}
                        >
                          {step.number}
                        </span>
                      </div>

                      <h3 className="relative mt-4 text-[19px] font-bold tracking-tight text-[#14301f]">
                        {step.title}
                      </h3>

                      <p className="relative mt-3 text-[14px] leading-[1.75] text-[#6b7b70]">
                        {step.description}
                      </p>

                      <span className="absolute bottom-0 left-0 h-[2px] w-0 bg-gradient-to-r from-[#174c35] to-[#7cc05a] transition-all duration-500 group-hover:w-full" />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}