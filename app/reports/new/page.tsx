import type { Metadata } from "next";
import ReportForm from "@/components/reports/ReportForm";

export const metadata: Metadata = {
  title: "Report a hazard | FOVE Road Sense",
};

export default function NewReportPage() {
  return <ReportForm />;
}
