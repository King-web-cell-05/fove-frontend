"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2, Lock, Mail } from "lucide-react";
import AuthShell from "./AuthShell";
import FormField from "./FormField";
import { login } from "@/lib/auth";

type Errors = { email?: string; password?: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [justRegistered, setJustRegistered] = useState(false);

  // Show a success banner after sign up (/login?registered=true)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("registered")) setJustRegistered(true);
  }, []);

  function validate(): Errors {
    const e: Errors = {};
    if (!email.trim()) e.email = "Enter your email address.";
    else if (!EMAIL_RE.test(email.trim())) e.email = "Enter a valid email address.";
    if (!password) e.password = "Enter your password.";
    return e;
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    setFormError(null);

    const v = validate();
    setErrors(v);
    if (Object.keys(v).length) return;

    setLoading(true);
    const res = await login({
      email: email.trim(),
      password,
      rememberMe: remember,
    });
    setLoading(false);

    if (!res.ok) {
      setFormError(res.message);
      if (res.fieldErrors) setErrors((prev) => ({ ...prev, ...res.fieldErrors }));
      return;
    }

    router.push("/dashboard");
  }

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in to"
      highlight="FOVE."
      subtitle="Access your reports, track their status and see what's happening on the road network."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-bold text-[#174c35] underline-offset-4 transition hover:text-[#5b9b47] hover:underline"
          >
            Create one
          </Link>
        </>
      }
    >
      {justRegistered && (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#cfe5c9] bg-[#eaf5e6] px-4 py-3 text-[13px] font-medium text-[#2f6d3b]"
        >
          <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
          Account created. Sign in to continue.
        </div>
      )}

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
            if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
          }}
          error={errors.email}
        />

        <FormField
          id="password"
          name="password"
          type="password"
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          icon={<Lock size={17} />}
          value={password}
          onValueChange={(v) => {
            setPassword(v);
            if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
          }}
          error={errors.password}
          labelAside={
            <Link
              href="/forgot-password"
              className="text-[12px] font-semibold text-[#3f8a4f] transition hover:text-[#174c35]"
            >
              Forgot password?
            </Link>
          }
        />

        <label className="flex cursor-pointer items-center gap-2.5 text-[13px] font-medium text-[#526157]">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-4 w-4 cursor-pointer rounded border-[#c3d4bf] accent-[#174c35]"
          />
          Remember me
        </label>

        <button
          type="submit"
          disabled={loading}
          className="group inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#174c35] px-7 py-4 text-sm font-semibold tracking-wide text-white shadow-[0_14px_30px_-10px_rgba(23,76,53,0.6),inset_0_1px_0_rgba(255,255,255,0.12)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#12402d] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? (
            <>
              <Loader2 size={17} className="animate-spin" />
              Signing in…
            </>
          ) : (
            <>
              Sign in
              <ArrowRight
                size={17}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
}