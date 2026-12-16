"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, ExternalLink } from "lucide-react";
import AppShell from "@/components/dashboard/AppShell";
import { ErrorNotice, Loading } from "@/components/dashboard/Notices";
import { inputClass, labelClass } from "@/components/reports/fields";
import StatusBadge from "@/components/reports/StatusBadge";
import {
  getReview,
  reviewPhotoUrl,
  saveReview,
  type ReviewDetails,
} from "@/lib/admin";
import { streetViewUrl, toHash } from "@/lib/places";
import {
  formatDate,
  getCategories,
  SEVERITIES,
  STATUS_LABELS,
  type ReportStatus,
  type Severity,
} from "@/lib/reports";
import { useLoad } from "@/lib/useLoad";

const HazardMap = dynamic(() => import("@/components/reports/HazardMap"), { ssr: false });

/** What the button for each next status says, and what it means for people */
const ACTIONS: Record<ReportStatus, { label: string; done: string }> = {
  Submitted: { label: "Submitted", done: "Saved." },
  UnderReview: { label: "Put under review", done: "This hazard is now under review." },
  FurtherInspection: {
    label: "Needs an inspection",
    done: "This hazard now waits for an inspection.",
  },
  Verified: { label: "Verify", done: "Verified. Everyone now sees it as a verified hazard." },
  InProgress: { label: "Repair has started", done: "Marked as being repaired." },
  Resolved: { label: "Mark as resolved", done: "Resolved. It no longer counts as an open hazard." },
  Rejected: { label: "Reject", done: "Rejected. It is no longer shown on the map." },
};

export default function HazardReview({ id }: { id: string }) {
  const load = useCallback(() => getReview(id), [id]);
  const { data: hazard, error, retry } = useLoad(load);
  const [saved, setSaved] = useState<string | null>(null);

  return (
    <AppShell>
      <Link
        href="/admin"
        className="mb-6 flex w-fit items-center gap-2 text-[14px] font-semibold text-body hover:text-brand"
      >
        <ArrowLeft size={15} aria-hidden="true" />
        Review hazards
      </Link>

      {error?.status === 404 && (
        <h1 className="text-[clamp(1.8rem,3.6vw,2.6rem)]">Hazard not found</h1>
      )}
      {error && error.status !== 404 && (
        <ErrorNotice
          message={error.message}
          onRetry={error.status === 403 ? undefined : retry}
        />
      )}
      {!hazard && !error && <Loading label="Loading the hazard…" />}

      {hazard && (
        <>
          {saved && (
            <p
              role="status"
              className="mb-8 flex items-start gap-2.5 rounded-xl border border-[#c5dcc3] bg-mist px-4 py-3 text-[14px] font-medium text-brand"
            >
              <CheckCircle2 size={17} aria-hidden="true" className="mt-0.5 shrink-0" />
              {saved}
            </p>
          )}

          <StatusBadge status={hazard.status} />
          <h1 className="mt-3 max-w-[820px] break-words text-[clamp(1.8rem,3.6vw,2.6rem)]">
            {hazard.reports[0]?.title ?? hazard.category}
          </h1>

          <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-14">
            <div className="min-w-0 space-y-10">
              {(hazard.reports.length > 1 || hazard.stillThere > 0 || hazard.gone > 0) && (
                <Crowd hazard={hazard} />
              )}
              {hazard.reports.map((report) => (
                <Report key={report.id} hazardId={hazard.id} report={report} />
              ))}
              <Place hazard={hazard} />
              <History hazard={hazard} />
            </div>

            <div>
              <Decision
                // Starts again from the saved values after every change
                key={`${hazard.status}-${hazard.categoryId}-${hazard.severity}`}
                hazard={hazard}
                onSaved={(message) => {
                  setSaved(message);
                  window.scrollTo({ top: 0 });
                  retry();
                }}
                onReload={() => {
                  setSaved(null);
                  retry();
                }}
              />
            </div>
          </div>
        </>
      )}
    </AppShell>
  );
}

function Decision({
  hazard,
  onSaved,
  onReload,
}: {
  hazard: ReviewDetails;
  onSaved: (message: string) => void;
  onReload: () => void;
}) {
  const { data: categories } = useLoad(getCategories);
  const [categoryId, setCategoryId] = useState(hazard.categoryId);
  const [severity, setSeverity] = useState<Severity>(hazard.severity);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<{ message: string; reload: boolean } | null>(null);

  const corrected = categoryId !== hazard.categoryId || severity !== hazard.severity;

  async function save(status: ReportStatus, stillThere = false) {
    setSaving(true);
    setProblem(null);
    const res = await saveReview(hazard.id, {
      currentStatus: hazard.status,
      status,
      categoryId,
      severity,
      stillThere,
    });
    setSaving(false);

    if (res.ok) {
      onSaved(
        stillThere
          ? "Saved. It stays open, and the answers that said it is fixed were cleared."
          : status === hazard.status
            ? "Your corrections were saved."
            : ACTIONS[status].done
      );
    } else {
      setProblem({ message: res.message, reload: res.status === 409 });
    }
  }

  const options = categories ?? [{ id: hazard.categoryId, name: hazard.category }];

  return (
    <section
      aria-labelledby="decision-heading"
      className="rounded-2xl border border-line bg-white p-5 sm:p-6 lg:sticky lg:top-6"
    >
      <h2 id="decision-heading" className="text-[20px]">
        Your decision
      </h2>

      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor="category" className={labelClass}>
            Category
          </label>
          <select
            id="category"
            value={categoryId}
            onChange={(event) => setCategoryId(Number(event.target.value))}
            className={inputClass()}
          >
            {options.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="severity" className={labelClass}>
            Severity
          </label>
          <select
            id="severity"
            value={severity}
            onChange={(event) => setSeverity(event.target.value as Severity)}
            className={inputClass()}
          >
            {SEVERITIES.map(({ value, hint }) => (
              <option key={value} value={value}>
                {value}. {hint}
              </option>
            ))}
          </select>
        </div>
      </div>

      {corrected && (
        <button
          type="button"
          disabled={saving}
          onClick={() => save(hazard.status)}
          className="mt-3 min-h-10 text-[14px] font-semibold text-brand underline underline-offset-4"
        >
          Save corrections only
        </button>
      )}

      <div className="mt-5 space-y-2.5 border-t border-line pt-5">
        {hazard.gone > 0 && hazard.nextStatuses.length > 0 && hazard.status !== "Rejected" && (
          <button
            type="button"
            disabled={saving}
            onClick={() => save(hazard.status, true)}
            className="btn btn-secondary w-full"
          >
            I checked, it is still there
          </button>
        )}
        {hazard.nextStatuses.map((status, index) => (
          <button
            key={status}
            type="button"
            disabled={saving}
            onClick={() => save(status)}
            className={`btn w-full ${
              status === "Rejected"
                ? "border-[#e8b9b2] bg-white text-[#b23d2e] hover:bg-[#fdecea]"
                : index === 0
                  ? "btn-primary"
                  : "btn-secondary"
            }`}
          >
            {ACTIONS[status].label}
          </button>
        ))}
      </div>

      {problem && (
        <p role="alert" className="mt-4 text-[14px] font-medium text-[#b23d2e]">
          {problem.message}{" "}
          {problem.reload && (
            <button
              type="button"
              onClick={() => {
                setProblem(null);
                onReload();
              }}
              className="font-semibold underline underline-offset-4"
            >
              Load again
            </button>
          )}
        </p>
      )}
      <p className="mt-4 text-[13px] text-muted">
        Everyone who reported it sees the new status, but not your name. They get an email
        when you verify, resolve or reject it, or when its repair starts.
      </p>
    </section>
  );
}

function Crowd({ hazard }: { hazard: ReviewDetails }) {
  const { reports, stillThere, gone, mayBeFixed } = hazard;
  return (
    <section aria-labelledby="crowd-heading">
      <h2 id="crowd-heading" className="text-[20px]">
        What people say
      </h2>
      <dl className="mt-4 grid grid-cols-3 gap-2">
        {[
          ["Reports", reports.length],
          ["Still there", stillThere],
          ["Fixed", gone],
        ].map(([label, count]) => (
          <div key={label} className="rounded-lg bg-mist px-3.5 py-2.5">
            <dt className="text-[13px] text-body">{label}</dt>
            <dd className="text-[22px] font-semibold">{count}</dd>
          </div>
        ))}
      </dl>
      {mayBeFixed && (
        <p className="mt-3 text-[14px] text-body">
          Most people say it is fixed. Check it before you mark it as resolved.
        </p>
      )}
    </section>
  );
}

function Report({
  hazardId,
  report,
}: {
  hazardId: string;
  report: ReviewDetails["reports"][number];
}) {
  return (
    <section aria-label={`Report by ${report.reporterName}`}>
      <p className="text-[14px] text-muted">
        Reported by <span className="font-semibold text-ink">{report.reporterName}</span>,{" "}
        {formatDate(report.createdAt, true)}. They chose {report.severity.toLowerCase()} severity.
      </p>
      <p className="mt-4 whitespace-pre-line break-words text-[16px] leading-[1.7] text-body">
        {report.description}
      </p>
      {report.photos.length > 0 ? (
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4">
          {report.photos.map((photo, index) => (
            <li key={photo.id}>
              <a
                href={reviewPhotoUrl(hazardId, photo.id)}
                target="_blank"
                rel="noreferrer"
                className="relative block aspect-[4/3] overflow-hidden rounded-[10px] border border-line bg-mist"
              >
                <Image
                  src={reviewPhotoUrl(hazardId, photo.id)}
                  alt={`Photo ${index + 1} of ${report.title}`}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-[14px] text-muted">No photos were sent with this report.</p>
      )}
    </section>
  );
}

function Place({ hazard }: { hazard: ReviewDetails }) {
  const link = "inline-flex min-h-10 items-center gap-1.5 text-[14px] font-semibold text-brand underline underline-offset-4";
  return (
    <section aria-labelledby="place-heading">
      <h2 id="place-heading" className="text-[20px]">
        {hazard.roadName ?? "Location"}
      </h2>
      <div className="mt-4 h-[300px] overflow-hidden rounded-xl border border-line bg-mist">
        <HazardMap position={hazard} />
      </div>
      <div className="mt-2 flex flex-wrap gap-x-6">
        <Link href={`/map${toHash(hazard)}`} className={link}>
          Open on the hazard map
        </Link>
        <a href={streetViewUrl(hazard)} target="_blank" rel="noreferrer" className={link}>
          Google Street View
          <ExternalLink size={14} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

function History({ hazard }: { hazard: ReviewDetails }) {
  return (
    <section aria-labelledby="history-heading">
      <h2 id="history-heading" className="text-[20px]">
        Status history
      </h2>
      <ol className="mt-4 border-t border-line text-[15px]">
        {hazard.statusHistory.map((change) => (
          <li
            key={`${change.status}-${change.changedAt}`}
            className="flex flex-wrap justify-between gap-x-8 border-b border-line py-3.5"
          >
            <span>
              <span className="font-semibold">{STATUS_LABELS[change.status]}</span>
              <span className="text-muted"> by {change.changedBy}</span>
            </span>
            <time dateTime={change.changedAt} className="text-muted">
              {formatDate(change.changedAt, true)}
            </time>
          </li>
        ))}
      </ol>
    </section>
  );
}
