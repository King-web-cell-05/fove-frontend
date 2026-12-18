"use client";

import { useEffect, useState } from "react";
import { LogoMark } from "./Logo";

/** A server that is awake answers well before this */
const SLOW_AFTER = 4000;

type Props = {
  /** What is happening, such as "Loading your account" */
  label: string;
  /** Explains a long wait. Off when the wait does not depend on the server. */
  explainWait?: boolean;
};

/**
 * Covers the page while there is nothing to show yet. It looks like the screen the
 * installed app opens with (public/startup), so opening FOVE feels like one step.
 */
export default function LoadingScreen({ label, explainWait = true }: Props) {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!explainWait) return;
    const timer = setTimeout(() => setSlow(true), SLOW_AFTER);
    return () => clearTimeout(timer);
  }, [explainWait]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[1500] flex flex-col items-center justify-center bg-night px-8 text-center"
    >
      <LogoMark tone="dark" className="h-[72px] w-[72px] rounded-[18px]" />
      <p className="mt-6 text-[26px] font-bold tracking-[-0.03em] text-white">
        FOVE <span className="font-medium text-[#a9bcae]">Road Sense</span>
      </p>

      <div aria-hidden="true" className="mt-10 h-[3px] w-32 overflow-hidden rounded-full bg-white/12">
        <div className="loading-bar h-full w-2/5 rounded-full bg-lime" />
      </div>
      <p className="mt-5 min-h-[48px] max-w-[300px] text-[14px] leading-6 text-[#a9bcae]">
        {slow ? "FOVE is waking up after a quiet time. This can take up to a minute." : `${label}…`}
      </p>

      <p className="absolute inset-x-0 bottom-[max(28px,env(safe-area-inset-bottom))] text-[13px] text-[#7f978a]">
        Smarter roads. Safer journeys.
      </p>
    </div>
  );
}
