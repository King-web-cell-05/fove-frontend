"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import Logo from "@/components/Logo";

const ease = [0.22, 1, 0.36, 1] as const;

type Props = {
  title: string;
  highlight: string;
  subtitle: React.ReactNode;
  children: React.ReactNode;
  footer: React.ReactNode;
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
          <path key={r.d} d={r.d} stroke="#17472f" strokeWidth={r.w} />
        ))}
        {roads.map((r) => (
          <path
            key={`c-${r.d}`}
            d={r.d}
            stroke="rgba(183,245,106,0.3)"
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
          className="absolute -inset-3 rounded-full opacity-25"
          style={{ backgroundColor: color }}
        />
        <span
          className="relative block h-3.5 w-3.5 rounded-full border-2 border-[rgba(255,255,255,0.9)]"
          style={{ backgroundColor: color }}
        />
      </motion.span>
    </span>
  );
}

export default function AuthShell({
  title,
  highlight,
  subtitle,
  children,
  footer,
}: Props) {
  return (
    <main className="grid min-h-screen bg-canvas lg:grid-cols-2">
      {/* BRAND SIDE (left) */}
      <aside className="relative hidden bg-deep text-white lg:block">
        <div className="sticky top-0 h-screen overflow-hidden">
          <BackdropMap />

          <Pin left="82%" top="26%" color="#e59b43" delay={0.5} />
          <Pin left="76%" top="55%" color="#dc5d4d" delay={0.65} />
          <Pin left="17%" top="27%" color="#7fc389" delay={0.8} />

          <div className="relative flex h-full flex-col justify-between p-12 xl:p-16">
            <Logo tone="dark" />

            <div>
              <h2 className="max-w-[520px] text-[clamp(2.4rem,3.8vw,3.75rem)]">
                Every report is a step toward{" "}
                <span className="accent-serif text-lime">safer roads.</span>
              </h2>
              <p className="mt-6 max-w-[420px] text-[16px] leading-[1.7] text-[#c1d0c5]">
                Document road hazards with photos and location, then follow each
                report from submission to verification.
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* FORM SIDE (right) */}
      <section className="flex min-w-0 flex-col px-5 py-5 sm:px-10 lg:px-16 lg:py-12">
        <div className="flex items-center justify-between">
          {/* Mobile only: the desktop logo sits on the brand panel */}
          <Logo className="lg:hidden" />

          <Link
            href="/"
            className="ml-auto inline-flex items-center gap-2 py-2 text-[14px] font-medium text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            Home
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease }}
          className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-10"
        >
          <h1 className="text-[clamp(2rem,3.4vw,2.6rem)]">
            {title} <span className="accent-serif text-brand">{highlight}</span>
          </h1>
          <p className="mt-3.5 text-[15px] leading-[1.65] text-body">
            {subtitle}
          </p>

          <div className="mt-8">{children}</div>

          <div className="mt-7 text-center text-[14px] text-body">{footer}</div>
        </motion.div>
      </section>
    </main>
  );
}
