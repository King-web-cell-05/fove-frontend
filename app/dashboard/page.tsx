import type { Metadata } from "next";
import AccountHome from "@/components/dashboard/AccountHome";

export const metadata: Metadata = {
  title: "Your account | FOVE Road Sense",
};

export default function DashboardPage() {
  return <AccountHome />;
}
