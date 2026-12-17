"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { useInstallWay } from "@/lib/install";
import InstallButton from "./InstallButton";

const HIDDEN_KEY = "fove.installStripHidden";

function wasHidden() {
  try {
    return localStorage.getItem(HIDDEN_KEY) === "true";
  } catch {
    return false;
  }
}

/** One quiet line on the dashboard. Closing it is remembered. */
export default function InstallStrip() {
  const way = useInstallWay();
  const [hidden, setHidden] = useState(false);
  if (!way || hidden || wasHidden()) return null;

  return (
    <section
      aria-label="Install FOVE"
      className="mt-4 flex items-center gap-3 rounded-2xl border border-line bg-white py-3 pl-5 pr-2"
    >
      <p className="min-w-0 flex-1 text-[14px] leading-[1.5] text-body">
        <strong className="font-semibold text-ink">Get the FOVE app.</strong>
        <span className="hidden sm:inline"> Open it from your home screen, full screen.</span>
      </p>
      <InstallButton className="btn-primary min-h-11 shrink-0 px-4" />
      <button
        type="button"
        aria-label="Hide this"
        onClick={() => {
          try {
            localStorage.setItem(HIDDEN_KEY, "true");
          } catch {
            // Private browsing can refuse. It is then hidden until the next visit.
          }
          setHidden(true);
        }}
        className="grid h-11 w-11 shrink-0 place-items-center text-muted hover:text-ink"
      >
        <X size={18} aria-hidden="true" />
      </button>
    </section>
  );
}
