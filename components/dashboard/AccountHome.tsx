"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import ReportList from "@/components/reports/ReportList";
import { getCurrentUser } from "@/lib/auth";
import { useLoad } from "@/lib/useLoad";
import AppShell from "./AppShell";
import { ErrorNotice, Loading } from "./Notices";

// The API decides who is signed in. This page only reacts to its answer.
export default function AccountHome() {
  const { data: user, error, retry } = useLoad(getCurrentUser);

  return (
    <AppShell>
      {error && <ErrorNotice message={error.message} onRetry={retry} />}
      {!user && !error && <Loading label="Loading your account…" />}

      {user && (
        <>
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-7">
            <div className="min-w-0">
              <h1 className="break-words text-[clamp(2rem,4.4vw,3.2rem)]">
                Welcome, <span className="accent-serif text-brand">{user.fullName}.</span>
              </h1>
              <p className="mt-3 break-words text-[15px] text-muted">
                {user.email} · {user.roles.join(", ")}
              </p>
            </div>
            <Link href="/reports/new" className="btn btn-primary w-full sm:w-auto">
              <Plus size={17} aria-hidden="true" />
              Report a hazard
            </Link>
          </div>

          <ReportList />
        </>
      )}
    </AppShell>
  );
}
