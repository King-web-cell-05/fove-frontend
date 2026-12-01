
"use client";

import { motion } from "framer-motion";
import {
  Camera,
  MapPin,
  ClipboardCheck,
  ChartNoAxesCombined,
  ArrowDown,
} from "lucide-react";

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

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="section-padding bg-[#f3f7f1]">
      <div className="container">
        <div className="grid items-start gap-14 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="lg:sticky lg:top-32">
            <span className="section-label">THE PROCESS</span>

            <h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-[#14231b] md:text-5xl">
              From road observation to
              <span className="gradient-text"> useful intelligence.</span>
            </h2>

            <p className="mt-6 max-w-[420px] text-sm leading-8 text-[#718075] md:text-base">
              FOVE creates a structured process for collecting, locating,
              reviewing and understanding road condition information.
            </p>

            <div className="mt-9 inline-flex items-center gap-3 rounded-xl border border-[#dce7d9] bg-white px-5 py-4">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-[#174c35] text-[#b7f56a]">
                <MapPin size={20} />
              </span>
              <div>
                <p className="text-xs font-extrabold text-[#1a3023]">
                  Location matters
                </p>
                <p className="mt-1 text-[10px] text-[#829087]">
                  Every report has a geographical context
                </p>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute bottom-12 left-[25px] top-12 hidden w-px bg-[#cbdcc7] sm:block" />

            <div className="flex flex-col gap-5">
              {steps.map((step, index) => {
                const Icon = step.icon;

                return (
                  <motion.div
                    key={step.number}
                    initial={{ opacity: 0, x: 25 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="relative flex gap-5 rounded-2xl border border-[#e2eadf] bg-white p-6 sm:gap-7 sm:p-8"
                  >
                    <div className="relative z-10 grid h-[52px] w-[52px] shrink-0 place-items-center rounded-2xl bg-[#174c35] text-[#b7f56a] shadow-lg shadow-[#174c35]/10">
                      <Icon size={23} />
                    </div>

                    <div className="flex-1">
                      <span className="text-[10px] font-extrabold tracking-[2px] text-[#78a96b]">
                        STEP {step.number}
                      </span>

                      <h3 className="mt-2 text-lg font-extrabold text-[#1a3023]">
                        {step.title}
                      </h3>

                      <p className="mt-3 text-sm leading-7 text-[#78847b]">
                        {step.description}
                      </p>
                    </div>

                    {index !== steps.length - 1 && (
                      <div className="absolute -bottom-[17px] left-[43px] z-20 grid h-8 w-8 place-items-center rounded-full border border-[#dce7d9] bg-white text-[#6e9c60] sm:left-[43px]">
                        <ArrowDown size={14} />
                      </div>
                    )}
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
