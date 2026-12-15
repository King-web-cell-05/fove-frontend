"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut } from "lucide-react";
import Logo from "@/components/Logo";
import { getCurrentUser, logout, type CurrentUser } from "@/lib/auth";

// The API decides who is signed in. This page only reacts to its answer.
export default function AccountHome() {
  const router = useRouter();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let current = true;

    getCurrentUser().then((res) => {
      if (!current) return;
      if (res.ok) {
        setUser(res.data);
        setError(null);
      } else if (res.status === 401) {
        router.replace("/login");
      } else {
        setError(res.message);
      }
    });

    return () => {
      current = false;
    };
  }, [attempt, router]);

  async function onSignOut() {
    setSigningOut(true);
    const res = await logout();

    if (res.ok) {
      router.replace("/login");
      return;
    }
    setSigningOut(false);
    setError(`You are still signed in. ${res.message}`);
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-line">
        <div className="wrap flex h-16 items-center justify-between md:h-[72px]">
          <Logo />
          {user && (
            <button
              type="button"
              onClick={onSignOut}
              disabled={signingOut}
              className="btn btn-secondary min-h-10 px-4"
            >
              <LogOut size={15} aria-hidden="true" />
              {signingOut ? "Signing out…" : "Sign out"}
            </button>
          )}
        </div>
      </header>

      <main className="wrap py-12 md:py-20">
        {error && (
          <div
            role="alert"
            className="mb-8 flex max-w-[620px] flex-wrap items-center justify-between gap-4 rounded-xl border border-[#f1c9c3] bg-[#fdecea] px-4 py-3 text-[14px] font-medium text-[#b23d2e]"
          >
            {error}
            {!user && (
              <button
                type="button"
                onClick={() => setAttempt((n) => n + 1)}
                className="font-semibold underline underline-offset-4"
              >
                Try again
              </button>
            )}
          </div>
        )}

        {!user && !error && (
          <p role="status" className="flex items-center gap-2.5 text-[15px] text-muted">
            <Loader2 size={17} className="animate-spin" aria-hidden="true" />
            Loading your account…
          </p>
        )}

        {user && (
          <div className="max-w-[620px]">
            <h1 className="break-words text-[clamp(2rem,4.4vw,3.2rem)]">
              Welcome, <span className="accent-serif text-brand">{user.fullName}.</span>
            </h1>
            <p className="mt-4 text-[16px] leading-[1.7] text-body">
              You are signed in. Hazard reporting is not available yet. Your
              reports will appear here once it is.
            </p>

            <dl className="mt-10 border-t border-line text-[15px]">
              <div className="flex flex-wrap justify-between gap-x-8 gap-y-1 border-b border-line py-4">
                <dt className="text-muted">Email</dt>
                <dd className="min-w-0 break-words font-semibold">{user.email}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-x-8 gap-y-1 border-b border-line py-4">
                <dt className="text-muted">Account type</dt>
                <dd className="font-semibold">{user.roles.join(", ")}</dd>
              </div>
            </dl>
          </div>
        )}
      </main>
    </div>
  );
}
