import { useSyncExternalStore } from "react";

// Chrome, Edge and Samsung Internet send this when FOVE can be installed.
// TypeScript does not know it yet.
type InstallEvent = Event & { prompt: () => Promise<{ outcome: "accepted" | "dismissed" }> };

/** "steps" is for iPhones and iPads, which have no install window of their own. */
export type InstallWay = "prompt" | "steps" | null;

let saved: InstallEvent | null = null;
const listeners = new Set<() => void>();

function save(event: InstallEvent | null) {
  saved = event;
  listeners.forEach((listener) => listener());
}

// Listens as soon as this file loads, because the browser sends it only once
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    save(event as InstallEvent);
  });
  window.addEventListener("appinstalled", () => save(null));
}

/** True inside the installed app, false in a browser tab. */
export const isInstalledApp = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

export const isAppleMobile = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  // iPads say they are a Mac
  (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);

function currentWay(): InstallWay {
  if (isInstalledApp()) return null;
  if (saved) return "prompt";
  return isAppleMobile() ? "steps" : null;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** How this device can install FOVE. Null when it cannot, or already has. */
export const useInstallWay = () =>
  useSyncExternalStore<InstallWay>(subscribe, currentWay, () => null);

export async function showInstallPrompt() {
  const event = saved;
  if (!event) return;
  // The browser allows each one to be used once
  save(null);
  await event.prompt();
}
