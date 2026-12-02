"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";
import AuthShell from "./AuthShell";
import FormField from "./FormField";
import { register } from "@/lib/auth";

type Errors = {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  terms?: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function strength(pw: string) {
  const score = [
    pw.length >= 8,
    /[a-z]/.test(pw) && /[A-Z]/.test(pw),
    /\d/.test(pw),
    /[^A-Za-z0-9]/.test(pw),
  ].filter(Boolean).length;

  const labels = ["Too weak", "Weak", "Fair", "Good", "Strong"];
  const colors = ["#dc5d4d", "#dc5d4d", "#e59b43", "#7cc05a", "#3f8a4f"];
  return { score, label: labels[score], color: colors[score] };
}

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

    if (!password) e.password = "Create a password.";
    else if (password.length < 8) e.password = "Use at least 8 characters.";
    else if (!/[A-Za-z]/.test(password) || !/\d/.test(password))
      e.password = "Include at least one letter and one number.";

    if (!confirmPassword) e.confirmPassword = "Confirm your password.";
    else if (confirmPassword !== password)
      e.confirmPassword = "Passwords do not match.";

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
    });
    setLoading(false);

    if (!res.ok) {
      setFormError(res.message);
      if (res.fieldErrors) setErrors((prev) => ({ ...prev, ...res.fieldErrors }));
      return;
    }

    router.push("/login?registered=true");
  }

  const s = strength(password);

  return (
    <AuthShell
      eyebrow="Join FOVE"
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

        <div>
          <FormField
            id="password"
            name="password"
            type="password"
            label="Password"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            icon={<Lock size={17} />}
            value={password}
            onValueChange={(v) => {
              setPassword(v);
              clear("password");
            }}
            error={errors.password}
          />

          {password && (
            <div className="mt-3" aria-live="polite">
              <div className="flex gap-1.5">
                {[1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className="h-1.5 flex-1 rounded-full transition-colors duration-300"
                    style={{
                      backgroundColor: i <= s.score ? s.color : "#e3ebe1",
                    }}
                  />
                ))}
              </div>
              <p className="mt-1.5 text-[11px] font-semibold" style={{ color: s.color }}>
                {s.label}
              </p>
            </div>
          )}
        </div>

        <FormField
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          label="Confirm password"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          icon={<Lock size={17} />}
          value={confirmPassword}
          onValueChange={(v) => {
            setConfirmPassword(v);
            clear("confirmPassword");
          }}
          error={errors.confirmPassword}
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
              <Link href="/terms" className="font-semibold text-[#174c35] hover:underline">
                Terms and Conditions
              </Link>{" "}
              and the{" "}
              <Link href="/privacy" className="font-semibold text-[#174c35] hover:underline">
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
          className="group inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#174c35] px-7 py-4 text-sm font-semibold tracking-wide text-white shadow-[0_14px_30px_-10px_rgba(23,76,53,0.6),inset_0_1px_0_rgba(255,255,255,0.12)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#12402d] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70"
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