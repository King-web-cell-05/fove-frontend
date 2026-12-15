"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { ErrorNotice, Loading } from "@/components/dashboard/Notices";
import { formatDate, getReports } from "@/lib/reports";
import { useLoad } from "@/lib/useLoad";
import StatusBadge from "./StatusBadge";

export default function ReportList() {
  const [page, setPage] = useState(1);
  const load = useCallback(() => getReports(page), [page]);
  const { data, error, retry } = useLoad(load);

  const pageCount = data ? Math.ceil(data.totalCount / data.pageSize) : 0;

  return (
    <section aria-labelledby="reports-heading" className="mt-12 md:mt-16">
      <div className="mb-5 flex items-baseline justify-between gap-4">
        <h2 id="reports-heading" className="text-[22px]">
          Your reports
        </h2>
        {data && data.totalCount > 0 && (
          <p className="text-[14px] text-muted">{data.totalCount} in total</p>
        )}
      </div>

      {error && <ErrorNotice message={error.message} onRetry={retry} />}
      {!data && !error && <Loading label="Loading your reports…" />}

      {data?.totalCount === 0 && (
        <div className="border-y border-line py-10">
          <p className="font-semibold">You haven&apos;t reported a hazard yet.</p>
          <p className="mt-1 text-[15px] text-body">
            When you do, you can follow its status here.
          </p>
        </div>
      )}

      {data && data.items.length > 0 && (
        <ul className="border-t border-line">
          {data.items.map((report) => (
            <li key={report.id} className="border-b border-line">
              <Link
                href={`/reports/${report.id}`}
                className="group flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-5"
              >
                <span className="min-w-0 flex-1 basis-[260px]">
                  <span className="block break-words font-semibold underline-offset-4 group-hover:underline">
                    {report.title}
                  </span>
                  <span className="mt-1 block break-words text-[14px] text-muted">
                    {[report.category, report.roadName, formatDate(report.createdAt)]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </span>
                <StatusBadge status={report.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}

      {data && pageCount > 1 && (
        <nav aria-label="Report pages" className="mt-6 flex items-center gap-4">
          <button
            type="button"
            className="btn btn-secondary min-h-10 px-4"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            Newer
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
            Older
          </button>
        </nav>
      )}
    </section>
  );
}
