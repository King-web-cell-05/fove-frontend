"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";

const steps = [
  {
    title: "Report a road issue",
    description:
      "Submit an observation, add a description and attach a photograph of the road condition.",
  },
  {
    title: "Capture its location",
    description:
      "Use your current position or pick a point on the map, so the report sits where the hazard is.",
  },
  {
    title: "Review and verify",
    description:
      "Authorised personnel examine the report before it can be marked as verified.",
  },
  {
    title: "Generate useful insights",
    description:
      "Structured observations support monitoring, reporting and better-informed road safety decisions.",
  },
];

export default function HowItWorks() {
  const listRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 65%", "end 60%"],
  });

  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    mass: 0.4,
  });

  return (
    <section id="how-it-works" className="scroll-mt-16 py-20 md:py-28">
      <div className="wrap grid items-start gap-12 lg:grid-cols-2 lg:gap-20">
        <div className="lg:sticky lg:top-32">
          <h2 className="text-[clamp(2.1rem,4.4vw,3.6rem)]">
            From road observation to{" "}
            <span className="accent-serif text-brand">useful intelligence.</span>
          </h2>
          <p className="mt-6 max-w-[430px] text-[16px] leading-[1.7] text-body">
            Every report follows a structured process, so you can see where it
            stands.
          </p>
        </div>

        <div ref={listRef} className="relative pl-8 sm:pl-12">
          {/* Progress line, filled as the reader scrolls */}
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-px bg-[#c9d5c7]"
          />
          <motion.span
            aria-hidden="true"
            style={{ scaleY: progress }}
            className="absolute inset-y-0 -left-px w-[3px] origin-top bg-brand"
          />

          <ol>
            {steps.map((step, i) => (
              <li
                key={step.title}
                className="grid grid-cols-[36px_1fr] gap-4 border-b border-line py-8 first:pt-1 last:border-b-0 last:pb-1 sm:grid-cols-[56px_1fr] sm:gap-6 sm:py-10"
              >
                <span
                  aria-hidden="true"
                  className="font-serif text-[40px] leading-[0.8] text-brand sm:text-[48px]"
                >
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-[20px] sm:text-[22px]">{step.title}</h3>
                  <p className="mt-2.5 max-w-[440px] text-[15px] leading-[1.7] text-body">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
