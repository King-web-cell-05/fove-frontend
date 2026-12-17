"use client";

import { useRef } from "react";
import { Download, Share, SquarePlus, X } from "lucide-react";
import { showInstallPrompt, useInstallWay } from "@/lib/install";

/** Hidden where FOVE cannot be installed, or already is. */
export default function InstallButton({ className = "" }: { className?: string }) {
  const way = useInstallWay();
  const steps = useRef<HTMLDialogElement>(null);
  if (!way) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => (way === "prompt" ? showInstallPrompt() : steps.current?.showModal())}
        className={`btn gap-2 ${className}`}
      >
        <Download size={16} aria-hidden="true" />
        Install app
      </button>

      <dialog
        ref={steps}
        aria-labelledby="install-title"
        // A click on the dialog itself is a click outside its content
        onClick={(event) => event.target === event.currentTarget && steps.current?.close()}
        className="m-auto w-[min(400px,calc(100%-32px))] rounded-2xl bg-canvas text-left text-ink backdrop:bg-night/60"
      >
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <h2 id="install-title" className="text-[22px]">
              Install FOVE on this device
            </h2>
            <button
              type="button"
              onClick={() => steps.current?.close()}
              aria-label="Close"
              className="-mr-2 -mt-2 grid h-11 w-11 shrink-0 place-items-center text-muted hover:text-ink"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <ol className="mt-4 space-y-4 text-[16px] leading-[1.55] text-body">
            <li className="flex gap-3">
              <Share size={20} className="mt-0.5 shrink-0 text-brand" aria-hidden="true" />
              <span>
                In Safari, tap <strong className="text-ink">Share</strong>. If you don&apos;t see
                it, tap the three dots first.
              </span>
            </li>
            <li className="flex gap-3">
              <SquarePlus size={20} className="mt-0.5 shrink-0 text-brand" aria-hidden="true" />
              <span>
                Scroll down and tap <strong className="text-ink">Add to Home Screen</strong>, then{" "}
                <strong className="text-ink">Add</strong>.
              </span>
            </li>
          </ol>
          <p className="mt-5 border-t border-line pt-4 text-[14px] leading-[1.6] text-muted">
            Open FOVE from its icon after that. You sign in once more, because the app keeps its
            own session.
          </p>
        </div>
      </dialog>
    </>
  );
}
