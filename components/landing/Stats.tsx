"use client";

import { motion, type Variants } from "framer-motion";
import { Instrument_Serif, Manrope } from "next/font/google";
import { Camera, MapPinned, BarChart3, ShieldCheck } from "lucide-react";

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

const steps = [
  {
    icon: Camera,
    value: "01",
    label: "Report",
    description: "Submit road condition observations.",
  },
  {
    icon: MapPinned,
    value: "02",
    label: "Locate",
    description: "Connect observations to real locations.",
  },
  {
    icon: BarChart3,
    value: "03",
    label: "Understand",
    description: "Organise information into useful insights.",
  },
  {
    icon: ShieldCheck,
    value: "04",
    label: "Improve",
    description: "Support informed road safety decisions.",
  },
];

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const card: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function Stats() {
  return (
    <section
      className={`${sans.className} relative overflow-hidden border-y border-[#e3eae2] bg-white py-16 md:py-20`}
    >
      {/* Soft background accents */}
      <div className="pointer-events-none absolute -left-32 top-0 h-72 w-72 rounded-full bg-[#e6f3e0] opacity-70 blur-[100px]" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-72 w-72 rounded-full bg-[#eaf5e5] opacity-70 blur-[100px]" />

      <div className="relative mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-10">
        {/* Section intro */}
        <div className="mx-auto mb-12 max-w-[560px] text-center md:mb-14">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#5b9b47]">
            Structured observations. Smarter roads.
          </p>
          <h2 className="mt-3 text-[clamp(1.8rem,3.4vw,2.7rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-[#0f1f18]">
            From observation to{" "}
            <span
              className={`${serif.className} font-normal italic text-[#2f7a4a]`}
              style={{ fontSize: "1.1em" }}
            >
              insight
            </span>
          </h2>
        </div>

        <div className="relative">
          {/* Connector line (desktop only) */}
          <div
            aria-hidden
            className="absolute left-[12.5%] right-[12.5%] top-[2.4rem] hidden border-t border-dashed border-[#cfdccb] md:block"
          />

          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-4 md:gap-6"
          >
            {steps.map((step) => {
              const Icon = step.icon;

              return (
                <motion.div
                  key={step.value}
                  variants={card}
                  className="group relative rounded-2xl border border-[#e5ece3] bg-white/80 p-6 shadow-[0_1px_2px_rgba(20,50,30,0.04)] backdrop-blur transition duration-300 hover:-translate-y-1.5 hover:border-[#cfe0ca] hover:shadow-[0_24px_40px_-24px_rgba(25,61,37,0.25)]"
                >
                  <div className="flex items-start justify-between">
                    <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#eff7eb] text-[#3f8a45] ring-4 ring-white transition duration-300 group-hover:bg-[#174c35] group-hover:text-white">
                      <Icon size={21} />
                    </div>

                    <span
                      className={`${serif.className} text-[2.8rem] leading-none text-[#dbe8d6] transition-colors duration-300 group-hover:text-[#b9d6b0]`}
                    >
                      {step.value}
                    </span>
                  </div>

                  <h3 className="mt-6 text-[17px] font-bold tracking-tight text-[#14301f]">
                    {step.label}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-6 text-[#6b7b70]">
                    {step.description}
                  </p>

                  {/* Accent bar */}
                  <span className="absolute bottom-0 left-6 h-[2px] w-0 rounded-full bg-gradient-to-r from-[#174c35] to-[#7cc05a] transition-all duration-500 group-hover:w-[calc(100%-3rem)]" />
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}