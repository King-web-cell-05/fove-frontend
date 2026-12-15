import { Suspense } from "react";
import type { Metadata } from "next";
import HazardReview from "@/components/admin/HazardReview";

export const metadata: Metadata = {
  title: "Review a hazard | FOVE Road Sense",
};

type Props = { params: Promise<{ id: string }> };

// The id is only known when someone opens the page, so reading it must
// happen inside Suspense.
export default function HazardReviewPage(props: Props) {
  return (
    <Suspense>
      <Review {...props} />
    </Suspense>
  );
}

async function Review({ params }: Props) {
  const { id } = await params;
  return <HazardReview key={id} id={id} />;
}
