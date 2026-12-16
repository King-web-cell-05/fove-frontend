import { useSyncExternalStore } from "react";

// Carries the email from registration or sign-in to the verification page. It stays in this
// browser tab, so the address never appears in the URL.
const KEY = "fove.pendingVerification";

export type PendingVerification = {
  email: string;
  /** null when the user came from sign-in, so no code was sent just now */
  emailSent: boolean | null;
  /** Shows the server that this browser chose the password. It opens nothing by itself. */
  ownerToken: string;
};

export function savePendingVerification(value: PendingVerification) {
  sessionStorage.setItem(KEY, JSON.stringify(value));
}

export function clearPendingVerification() {
  sessionStorage.removeItem(KEY);
}

const noSubscribe = () => () => {};

/** undefined while the page loads, null when there is nothing saved. */
export function usePendingVerification(): PendingVerification | null | undefined {
  const raw = useSyncExternalStore<string | null | undefined>(
    noSubscribe,
    () => sessionStorage.getItem(KEY),
    () => undefined
  );

  if (!raw) return raw === undefined ? undefined : null;

  try {
    return JSON.parse(raw) as PendingVerification;
  } catch {
    return null;
  }
}
