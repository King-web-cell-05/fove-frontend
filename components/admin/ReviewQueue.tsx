"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { Camera } from "lucide-react";
import AppShell from "@/components/dashboard/AppShell";
import { ErrorNotice, Loading } from "@/components/dashboard/Notices";
import StatusBadge from "@/components/reports/StatusBadge";
import {
  getReviewCounts,
  getReviewList,
  REVIEW_STAGES,
  type ReviewCounts,
  type ReviewStage,
} from "@/lib/admin";
import { SEVERITY_PIN } from "@/lib/map";
import { formatDate } from "@/lib/reports";
import { useLoad } from "@/lib/useLoad";
import AdminNav from "./AdminNav";

const STAGES: Record<ReviewStage, { label: string; count: keyof ReviewCounts; empty: string }> = {
  Waiting: {
    label: "To review",
    count: "waiting",
    empty: "Nothing is waiting. New reports show up here.",
  },
  MaybeFixed: {
    label: "Maybe fixed",
    count: "maybeFixed",
    empty: "No hazard has been called fixed by three or more people.",
  },
  Verified: { label: "Verified", count: "verified", empty: "No verified hazards yet." },
  Resolved: { label: "Resolved", count: "resolved", empty: "No resolved hazards yet." },
  Rejected: { label: "Rejected", count: "rejected", empty: "No rejected reports." },
};

export default function ReviewQueue() {
  const [stage, setStage] = useState<ReviewStage>("Waiting");
  const { data: counts } = useLoad(getReviewCounts);

  return (
    <AppShell>
      <AdminNav />
      <h1 className="text-[clamp(1.9rem,3.6vw,2.7rem)]">Review hazards</h1>
      <p className="mt-3 max-w-[620px] text-body">
        Check what people reported. Drivers see a hazard as verified only after you
        confirm it here.
      </p>

      <div
        role="group"
        aria-label="Show"
        className="mt-8 grid grid-cols-2 gap-1 rounded-xl bg-mist p-1 sm:grid-cols-5"
      >
        {REVIEW_STAGES.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={stage === name}
            onClick={() => setStage(name)}
            className="min-h-11 rounded-lg text-[14px] font-semibold text-body aria-pressed:bg-white aria-pressed:text-brand aria-pressed:shadow-[0_1px_4px_rgb(11_42_29/14%)]"
          >
            {STAGES[name].label}
            {counts && <span className="ml-1.5 text-muted">{counts[STAGES[name].count]}</span>}
          </button>
        ))}
      </div>

      <Queue key={stage} stage={stage} />
    </AppShell>
  );
}

function Queue({ stage }: { stage: ReviewStage }) {
  const [page, setPage] = useState(1);
  const load = useCallback(() => getReviewList(stage, page), [stage, page]);
  const { data, error, retry } = useLoad(load);
  const pageCount = data ? Math.ceil(data.totalCount / data.pageSize) : 0;

  if (error) {
    return (
      <div className="mt-8">
        <ErrorNotice message={error.message} onRetry={error.status === 403 ? undefined : retry} />
      </div>
    );
  }
  if (!data) {
    return (
      <div className="mt-8">
        <Loading label="Loading hazards…" />
      </div>
    );
  }
  if (data.totalCount === 0) {
    return <p className="mt-8 border-y border-line py-10 text-body">{STAGES[stage].empty}</p>;
  }

  return (
    <>
      <ul className="mt-8 border-t border-line">
        {data.items.map((hazard) => (
          <li key={hazard.id} className="border-b border-line">
            <Link
              href={`/admin/hazards/${hazard.id}`}
              className="group flex items-start gap-4 py-5"
            >
              <span
                aria-hidden="true"
                className="h-12 w-1 shrink-0 rounded-full"
                style={{ background: SEVERITY_PIN[hazard.severity].color }}
              />
              <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-8 gap-y-2">
                <span className="min-w-0 flex-1 basis-[260px]">
                  <span className="block break-words font-semibold underline-offset-4 group-hover:underline">
                    {hazard.title}
                  </span>
                  <span className="mt-1 block break-words text-[14px] text-muted">
                    {[
                      hazard.category,
                      `${hazard.severity} severity`,
                      hazard.roadName,
                      hazard.reportCount > 1 && `${hazard.reportCount} people reported it`,
                      formatDate(hazard.createdAt),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </span>
                {hazard.photoCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 text-[14px] text-body">
                    <Camera size={15} aria-hidden="true" />
                    {hazard.photoCount}
                    <span className="sr-only">
                      {hazard.photoCount === 1 ? " photo" : " photos"}
                    </span>
                  </span>
                )}
                <StatusBadge status={hazard.status} />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {pageCount > 1 && (
        <nav aria-label="Pages" className="mt-6 flex items-center gap-4">
          <button
            type="button"
            className="btn btn-secondary min-h-10 px-4"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>
          <span className="text-[14px] text-muted">
            Page {data.page} of {pageCount}
          </span>
          <button
            type="button"
            className="btn btn-secondary min-h-10 px-4"
            disabled={page >= pageCount}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </nav>
      )}
    </>
  );
}
