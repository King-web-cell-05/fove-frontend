import type { MouseEvent } from "react";
import Link from "next/link";

type Props = {
  /** "dark" is for dark backgrounds */
  tone?: "light" | "dark";
  /** Shows only "FOVE" on phones, where the header is tight */
  compact?: boolean;
  className?: string;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
};

/** The F of FOVE, with its stem drawn as a road. Same shape as app/favicon.ico */
export function LogoMark({ tone = "light", className = "" }: Pick<Props, "tone" | "className">) {
  const dark = tone === "dark";
  return (
    <span
      className={`block shrink-0 overflow-hidden ${dark ? "bg-lime text-night" : "bg-brand text-lime"} ${className}`}
    >
      <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
        <path
          d="M17.5 12.5H48.5V21.5H31.5V30.5H44.5V39.5H31.5V52.5H17.5Z"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M22.8 17h3.4v7.5h-3.4zM22.8 29h3.4v7.5h-3.4zM22.8 41h3.4v7.5h-3.4z"
          className={dark ? "fill-lime" : "fill-brand"}
        />
      </svg>
    </span>
  );
}

export default function Logo({ tone = "light", compact, className = "", onClick }: Props) {
  const dark = tone === "dark";

  return (
    <Link
      href="/"
      aria-label="FOVE Road Sense home"
      onClick={onClick}
      className={`inline-flex w-fit items-center gap-3 ${className}`}
    >
      <LogoMark tone={tone} className="h-9 w-9 rounded-[9px]" />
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
