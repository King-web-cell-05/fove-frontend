"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

type Props = {
  title: string;
  subtitle?: string;
  /** Keeps the panel and its data, but out of sight */
  hidden?: boolean;
  onClose: () => void;
  children: ReactNode;
};

/** A card beside the map, or a sheet from the bottom on phones. */
export default function Panel({ title, subtitle, hidden, onClose, children }: Props) {
  const id = useId();
  const heading = useRef<HTMLHeadingElement>(null);

  // Take keyboard and screen reader users to what just opened
  useEffect(() => {
    if (!hidden) heading.current?.focus({ preventScroll: true });
  }, [hidden]);

  return (
    <section
      aria-labelledby={id}
      hidden={hidden}
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      className="absolute inset-x-0 bottom-0 z-20 max-h-[62%] overflow-y-auto overflow-x-hidden overscroll-contain rounded-t-2xl bg-canvas p-5 shadow-[0_-6px_30px_rgb(11_42_29/18%)] sm:inset-x-auto sm:bottom-auto sm:right-4 sm:top-4 sm:max-h-[calc(100%-2rem)] sm:w-[400px] sm:rounded-2xl sm:shadow-[0_8px_30px_rgb(11_42_29/18%)]"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2
            ref={heading}
            id={id}
            tabIndex={-1}
            className="break-words pt-1 text-[23px] outline-none"
          >
            {title}
          </h2>
          {subtitle && <p className="mt-1.5 break-words text-[14px] text-muted">{subtitle}</p>}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="-mr-1.5 -mt-1 grid h-10 w-10 shrink-0 place-items-center rounded-full text-body hover:bg-mist"
        >
          <X size={19} aria-hidden="true" />
        </button>
      </div>
      {children}
    </section>
  );
}
