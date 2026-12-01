
"use client";

import { motion } from "framer-motion";
import {
  Map,
  Camera,
  ChartNoAxesCombined,
  ClipboardCheck,
  BellRing,
  BrainCircuit,
  ArrowUpRight,
} from "lucide-react";

const features = [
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
    <section id="features" className="section-padding bg-white">
      <div className="container">
        <div className="mx-auto max-w-[650px] text-center">
          <span className="section-label">WHAT FOVE OFFERS</span>

          <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-[#14231b] md:text-5xl">
            Everything starts with
            <span className="gradient-text"> better information.</span>
          </h2>

          <p className="mt-5 text-sm leading-7 text-[#758178] md:text-base">
            FOVE brings road reporting, location intelligence and
            structured road condition monitoring together in one platform.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <motion.article
                key={feature.title}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: index * 0.07 }}
                className="feature-card rounded-2xl border border-[#e7ede6] bg-[#fbfcfa] p-7"
              >
                <div className="flex items-center justify-between">
                  <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#edf6e9] text-[#397e48]">
                    <Icon size={23} strokeWidth={1.9} />
                  </div>

                  <ArrowUpRight
                    size={18}
                    className="text-[#9aa79c]"
                  />
                </div>

                <h3 className="mt-7 text-lg font-extrabold text-[#1a3023]">
                  {feature.title}
                </h3>

                <p className="mt-3 min-h-[76px] text-sm leading-7 text-[#78847b]">
                  {feature.description}
                </p>

                <div className="mt-5 border-t border-[#e7ede6] pt-4">
                  <span className="text-[9px] font-extrabold tracking-[1.3px] text-[#6d9c61]">
                    {feature.tag}
                  </span>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
