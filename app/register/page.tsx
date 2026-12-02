import type { Metadata } from "next";
import RegisterForm from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Create account | FOVE Road Sense",
  description: "Create your FOVE Road Sense account and start reporting road hazards.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}