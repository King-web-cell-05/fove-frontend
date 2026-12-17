"use client";

import { useEffect } from "react";
import "@/lib/install";

/** Gets the installed app ready on every page. Shows nothing. */
export default function AppSetup() {
  useEffect(() => {
    // Not during development, where old files would get in the way
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // FOVE works without it, only the offline page is missing
    });
  }, []);

  return null;
}
