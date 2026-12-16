import type { Metadata } from "next";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot password | FOVE Road Sense",
  description: "Get a code by email and choose a new password.",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
