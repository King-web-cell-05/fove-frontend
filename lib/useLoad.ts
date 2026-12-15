"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { ApiResult } from "./api";

type LoadError = { status: number; message: string };

/**
 * Loads data when a page opens and sends signed-out visitors to the login page.
 * `load` must keep the same identity between renders, otherwise it runs again.
 */
export function useLoad<T>(load: () => Promise<ApiResult<T>>) {
  const router = useRouter();
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<LoadError | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;

    load().then((res) => {
      if (!current) return;
      if (res.ok) {
        setData(res.data);
        setError(null);
      } else if (res.status === 401) {
        router.replace("/login");
      } else {
        setError({ status: res.status, message: res.message });
      }
    });

    return () => {
      current = false;
    };
  }, [load, attempt, router]);

  return { data, error, retry: () => setAttempt((n) => n + 1) };
}
