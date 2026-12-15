import { Suspense } from "react";
import type { Metadata } from "next";
import ReportView from "@/components/reports/ReportView";

export const metadata: Metadata = {
  title: "Report details | FOVE Road Sense",
};

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    submitted?: string | string[];
    failedPhotos?: string | string[];
  }>;
};

// The URL is only known when someone opens the page, so reading it must
// happen inside Suspense.
export default function ReportPage(props: Props) {
  return (
    <Suspense>
      <Report {...props} />
    </Suspense>
  );
}

async function Report({ params, searchParams }: Props) {
  const [{ id }, { submitted, failedPhotos }] = await Promise.all([params, searchParams]);
  return (
    <ReportView
      key={id}
      id={id}
      justSubmitted={submitted === "true"}
      failedPhotos={Number(failedPhotos) || 0}
    />
  );
}
