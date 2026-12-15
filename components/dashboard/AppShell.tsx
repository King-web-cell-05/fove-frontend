"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import Logo from "@/components/Logo";
import { logout } from "@/lib/auth";
import { ErrorNotice } from "./Notices";

// The frame around every signed-in page
export default function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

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
        <div className="wrap flex h-16 items-center justify-between gap-4 md:h-[72px]">
          <Logo />
          <nav aria-label="Account" className="flex items-center gap-6">
            <Link
              href="/dashboard"
              className="hidden text-[14px] font-semibold text-body hover:text-brand sm:block"
            >
              My reports
            </Link>
            <button
              type="button"
              onClick={onSignOut}
              disabled={signingOut}
              className="btn btn-secondary min-h-10 px-4"
            >
              <LogOut size={15} aria-hidden="true" />
              {signingOut ? "Signing out…" : "Sign out"}
            </button>
          </nav>
        </div>
      </header>

      <main className="wrap py-10 md:py-16">
        {error && <ErrorNotice message={error} />}
        {children}
      </main>
    </div>
  );
}
