import type { MouseEvent } from "react";
import Link from "next/link";
import { Route } from "lucide-react";

type Props = {
  /** "dark" is for dark backgrounds */
  tone?: "light" | "dark";
  /** Shows only "FOVE" on phones, where the header is tight */
  compact?: boolean;
  className?: string;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
};

export default function Logo({ tone = "light", compact, className = "", onClick }: Props) {
  const dark = tone === "dark";

  return (
    <Link
      href="/"
      aria-label="FOVE Road Sense home"
      onClick={onClick}
      className={`inline-flex w-fit items-center gap-3 ${className}`}
    >
      <span
        className={`grid h-9 w-9 place-items-center rounded-[9px] ${
          dark ? "bg-lime text-night" : "bg-brand text-lime"
        }`}
      >
        <Route size={19} strokeWidth={2.2} aria-hidden="true" />
      </span>
      <span
        className={`text-[17px] font-bold tracking-[-0.03em] ${
          dark ? "text-white" : "text-ink"
        }`}
      >
        FOVE
        <span
          className={`ml-1.5 font-medium ${compact ? "hidden sm:inline" : ""} ${dark ? "text-[#a9bcae]" : "text-muted"}`}
        >
          Road Sense
        </span>
      </span>
    </Link>
  );
}
