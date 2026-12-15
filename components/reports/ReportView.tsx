"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import AppShell from "@/components/dashboard/AppShell";
import { ErrorNotice, Loading } from "@/components/dashboard/Notices";
import { formatDate, getReport, STATUS_LABELS } from "@/lib/reports";
import { useLoad } from "@/lib/useLoad";
import ReportPhotos from "./ReportPhotos";
import StatusBadge from "./StatusBadge";

const HazardMap = dynamic(() => import("./HazardMap"), { ssr: false });

type Props = { id: string; justSubmitted: boolean; failedPhotos: number };

export default function ReportView({ id, justSubmitted, failedPhotos }: Props) {
  const load = useCallback(() => getReport(id), [id]);
  const { data: report, error, retry } = useLoad(load);
  const [photosAdded, setPhotosAdded] = useState(false);

  return (
    <AppShell>
      <Link
        href="/dashboard"
        className="mb-6 flex w-fit items-center gap-2 text-[14px] font-semibold text-body hover:text-brand"
      >
        <ArrowLeft size={15} aria-hidden="true" />
        My reports
      </Link>

      {error?.status === 404 && (
        <div>
          <h1 className="text-[clamp(1.8rem,3.6vw,2.6rem)]">Report not found</h1>
          <p className="mt-3 text-body">
            It doesn&apos;t exist, or it belongs to another account.
          </p>
        </div>
      )}
      {error && error.status !== 404 && (
        <ErrorNotice message={error.message} onRetry={retry} />
      )}
      {!report && !error && <Loading label="Loading the report…" />}

      {report && (
        <>
          {justSubmitted && (
            <p
              role="status"
              className="mb-8 flex items-start gap-2.5 rounded-xl border border-[#c5dcc3] bg-mist px-4 py-3 text-[14px] font-medium text-brand"
            >
              <CheckCircle2 size={17} aria-hidden="true" className="mt-0.5 shrink-0" />
              Your report was submitted. Follow its status here.
            </p>
          )}
          {failedPhotos > 0 && !photosAdded && (
            <ErrorNotice
              message={`${failedPhotos === 1 ? "1 photo" : `${failedPhotos} photos`} couldn't be uploaded. You can add photos again below.`}
            />
          )}

          <StatusBadge status={report.status} />
          <h1 className="mt-3 max-w-[820px] break-words text-[clamp(1.8rem,3.6vw,2.6rem)]">
            {report.title}
          </h1>

          <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-14">
            <div className="min-w-0">
              <p className="whitespace-pre-line break-words text-[16px] leading-[1.7] text-body">
                {report.description}
              </p>

              <dl className="mt-8 border-t border-line text-[15px]">
                {[
                  ["Category", report.category],
                  ["Reported severity", report.severity],
                  ["Road", report.roadName ?? "Not given"],
                  ["Coordinates", `${report.latitude}, ${report.longitude}`],
                  ["Reported", formatDate(report.createdAt, true)],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex flex-wrap justify-between gap-x-8 gap-y-1 border-b border-line py-3.5"
                  >
                    <dt className="text-muted">{label}</dt>
                    <dd className="min-w-0 break-words font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="min-w-0">
              <div className="h-[320px] overflow-hidden rounded-xl border border-line bg-mist">
                <HazardMap position={report} />
              </div>

              <h2 className="mt-9 text-[20px]">Status history</h2>
              <ol className="mt-4 border-t border-line text-[15px]">
                {report.statusHistory.map((change) => (
                  <li
                    key={`${change.status}-${change.changedAt}`}
                    className="flex flex-wrap justify-between gap-x-8 border-b border-line py-3.5"
                  >
                    <span className="font-semibold">{STATUS_LABELS[change.status]}</span>
                    <time dateTime={change.changedAt} className="text-muted">
                      {formatDate(change.changedAt, true)}
                    </time>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <ReportPhotos
            report={report}
            onChanged={() => {
              setPhotosAdded(true);
              retry();
            }}
          />
        </>
      )}
    </AppShell>
  );
}
