"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import Logo from "@/components/Logo";
import { logout } from "@/lib/auth";
import { ErrorNotice } from "./Notices";

const LINKS = [
  { href: "/map", label: "Map" },
  { href: "/dashboard", label: "My reports" },
];

type Props = {
  children: ReactNode;
  /** Gives the page everything below the header, without margins */
  fullScreen?: boolean;
};

// The frame around every signed-in page
export default function AppShell({ children, fullScreen }: Props) {
  const pathname = usePathname();
  const [error, setError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  async function onSignOut() {
    setSigningOut(true);
    const res = await logout();

    if (res.ok) {
      // A full page load, so nothing this user saw stays in memory
      window.location.replace("/login");
      return;
    }
    setSigningOut(false);
    setError(`You are still signed in. ${res.message}`);
  }

  return (
    <div className={fullScreen ? "flex h-dvh flex-col" : "min-h-screen"}>
      <header className="border-b border-line">
        <div className="wrap flex h-16 items-center justify-between gap-4 md:h-[72px]">
          <Logo compact />
          <nav aria-label="Account" className="flex items-center gap-4 sm:gap-7">
            {LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className="whitespace-nowrap py-2 text-[14px] font-semibold text-body underline-offset-8 hover:text-brand aria-[current=page]:text-brand aria-[current=page]:underline"
              >
                {label}
              </Link>
            ))}
            <button
              type="button"
              onClick={onSignOut}
              disabled={signingOut}
              aria-label="Sign out"
              className="btn btn-secondary min-h-10 px-3 sm:px-4"
            >
              <LogOut size={15} aria-hidden="true" />
              <span className="hidden sm:inline">
                {signingOut ? "Signing out…" : "Sign out"}
              </span>
            </button>
          </nav>
        </div>
      </header>

      <main className={fullScreen ? "relative min-h-0 flex-1" : "wrap py-10 md:py-16"}>
        {error && <ErrorNotice message={error} />}
        {children}
      </main>
    </div>
  );
}
