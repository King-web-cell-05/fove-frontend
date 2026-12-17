import { Loader2 } from "lucide-react";

/** Covers the page, so that the press on "Sign out" is never in doubt. */
export function SigningOut() {
  return (
    <div
      role="status"
      className="fixed inset-0 z-[2000] grid place-items-center bg-canvas"
    >
      <p className="flex items-center gap-3 text-[17px] font-semibold text-brand">
        <Loader2 size={20} className="animate-spin" aria-hidden="true" />
        Signing you out…
      </p>
    </div>
  );
}

/** The free server sleeps when nobody uses FOVE. Say so instead of only spinning. */
export function WakingUp() {
  return (
    <p
      role="status"
      className="border-b border-line bg-mist px-5 py-2.5 text-center text-[14px] text-body"
    >
      <Loader2
        size={14}
        className="mr-2 inline animate-spin align-[-2px] text-brand"
        aria-hidden="true"
      />
      FOVE is waking up after a quiet time. This can take up to a minute.
    </p>
  );
}
