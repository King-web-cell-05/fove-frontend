import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";

export function ErrorNotice({
  message,
  onRetry,
  children,
}: {
  message: string;
  onRetry?: () => void;
  children?: ReactNode;
}) {
  return (
    <div
      role="alert"
      className="mb-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-xl border border-[#f1c9c3] bg-[#fdecea] px-4 py-3 text-[14px] font-medium text-[#b23d2e]"
    >
      <span>
        {message} {children}
      </span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="font-semibold underline underline-offset-4"
        >
          Try again
        </button>
      )}
    </div>
  );
}

export function Loading({ label }: { label: string }) {
  return (
    <p role="status" className="flex items-center gap-2.5 text-[15px] text-muted">
      <Loader2 size={17} className="animate-spin" aria-hidden="true" />
      {label}
    </p>
  );
}
