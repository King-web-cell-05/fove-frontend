import type { Metadata } from "next";
import VerifyEmailForm from "@/components/auth/VerifyEmailForm";

export const metadata: Metadata = {
  title: "Verify your email | FOVE Road Sense",
  description: "Enter the code we emailed you to finish creating your account.",
};

export default function VerifyEmailPage() {
  return <VerifyEmailForm />;
}
