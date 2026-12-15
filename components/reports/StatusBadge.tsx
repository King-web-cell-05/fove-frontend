import { STATUS_LABELS, type ReportStatus } from "@/lib/reports";

const DOT: Record<ReportStatus, string> = {
  Submitted: "bg-muted",
  UnderReview: "bg-warning",
  FurtherInspection: "bg-warning",
  Verified: "bg-brand",
  InProgress: "bg-warning",
  Resolved: "bg-success",
  Rejected: "bg-danger",
};

export default function StatusBadge({ status }: { status: ReportStatus }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap text-[14px] font-semibold">
      <span aria-hidden="true" className={`h-2 w-2 rounded-full ${DOT[status]}`} />
      {STATUS_LABELS[status]}
    </span>
  );
}
