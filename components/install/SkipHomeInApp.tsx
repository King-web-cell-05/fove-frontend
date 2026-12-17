"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { isInstalledApp } from "@/lib/install";

/** People with the app do not need the page that introduces it. */
export default function SkipHomeInApp() {
  const router = useRouter();

  useEffect(() => {
    if (isInstalledApp()) router.replace("/dashboard");
  }, [router]);

  return null;
}
