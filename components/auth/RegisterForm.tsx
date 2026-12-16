"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Loader2,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";
import AuthShell from "./AuthShell";
import FormField from "./FormField";
import NewPasswordFields, { checkNewPassword } from "./NewPasswordFields";
import { EMAIL_RE, register } from "@/lib/auth";
import { savePendingVerification } from "@/lib/pendingVerification";

type Errors = {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  terms?: string;
};

export default function RegisterForm() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const clear = (key: keyof Errors) =>
    setErrors((p) => (p[key] ? { ...p, [key]: undefined } : p));

  function validate(): Errors {
    const e: Errors = {};

    if (fullName.trim().length < 2) e.fullName = "Enter your full name.";

    if (!email.trim()) e.email = "Enter your email address.";
    else if (!EMAIL_RE.test(email.trim())) e.email = "Enter a valid email address.";

    Object.assign(e, checkNewPassword(password, confirmPassword));

    if (!terms) e.terms = "You need to accept the terms to continue.";

    return e;
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    setFormError(null);

    const v = validate();
    setErrors(v);
    if (Object.keys(v).length) return;

    setLoading(true);
    const res = await register({
      fullName: fullName.trim(),
      email: email.trim(),
      password,
      confirmPassword,
      acceptTerms: terms,
    });
    setLoading(false);

    if (!res.ok) {
      setFormError(res.message);
      if (res.fieldErrors) setErrors((prev) => ({ ...prev, ...res.fieldErrors }));
      return;
    }

    savePendingVerification({
      email: res.data.email,
      emailSent: res.data.emailSent,
      ownerToken: res.data.ownerToken,
    });
    router.push("/verify-email");
  }

  return (
    <AuthShell
      title="Create your"
      highlight="account."
      subtitle="Report road hazards, add photo evidence and follow every report from submission to verification."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-bold text-[#174c35] underline-offset-4 transition hover:text-[#5b9b47] hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      {formError && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#f1c9c3] bg-[#fdecea] px-4 py-3 text-[13px] font-medium text-[#b23d2e]"
        >
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          {formError}
        </div>
      )}

      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <FormField
          id="fullName"
          name="fullName"
          label="Full name"
          placeholder="Your full name"
          autoComplete="name"
          icon={<User size={17} />}
          value={fullName}
          onValueChange={(v) => {
            setFullName(v);
            clear("fullName");
          }}
          error={errors.fullName}
        />

        <FormField
          id="email"
          name="email"
          type="email"
          label="Email address"
          placeholder="you@example.com"
          autoComplete="email"
          icon={<Mail size={17} />}
          value={email}
          onValueChange={(v) => {
            setEmail(v);
            clear("email");
          }}
          error={errors.email}
        />

        <NewPasswordFields
          password={password}
          confirmPassword={confirmPassword}
          errors={errors}
          onPassword={(v) => {
            setPassword(v);
            clear("password");
          }}
          onConfirmPassword={(v) => {
            setConfirmPassword(v);
            clear("confirmPassword");
          }}
        />

        <div>
          <label className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-[1.6] text-[#526157]">
            <input
              type="checkbox"
              checked={terms}
              onChange={(e) => {
                setTerms(e.target.checked);
                clear("terms");
              }}
              aria-invalid={!!errors.terms}
              className="mt-1 h-4 w-4 shrink-0 cursor-pointer rounded border-[#c3d4bf] accent-[#174c35]"
            />
            <span>
              I agree to the{" "}
              <Link href="/terms" target="_blank" className="font-semibold text-[#174c35] hover:underline">
                Terms and Conditions
              </Link>{" "}
              and the{" "}
              <Link href="/privacy" target="_blank" className="font-semibold text-[#174c35] hover:underline">
                Privacy Policy
              </Link>
              .
            </span>
          </label>

          {errors.terms && (
            <p
              role="alert"
              className="mt-2 flex items-center gap-1.5 text-[12px] font-medium text-[#c24535]"
            >
              <AlertCircle size={13} />
              {errors.terms}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary group w-full"
        >
          {loading ? (
            <>
              <Loader2 size={17} className="animate-spin" />
              Creating account…
            </>
          ) : (
            <>
              Create account
              <ArrowRight
                size={17}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </>
          )}
        </button>

        <p className="flex items-start gap-2 text-[12px] leading-[1.6] text-[#78847b]">
          <ShieldCheck size={15} className="mt-0.5 shrink-0 text-[#5b9b47]" />
          New accounts start as General Users. Inspector and administrator
          access is granted by an administrator.
        </p>
      </form>
    </AuthShell>
  );
}