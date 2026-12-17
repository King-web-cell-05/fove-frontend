"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2, Lock, Mail } from "lucide-react";
import AuthShell from "./AuthShell";
import FormField from "./FormField";
import { EMAIL_RE, login } from "@/lib/auth";
import { isInstalledApp } from "@/lib/install";
import { savePendingVerification } from "@/lib/pendingVerification";

type Errors = { email?: string; password?: string };

// The query string does not change while this page is open
const noSubscribe = () => () => {};

export default function LoginForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // Phones close apps all the time, so in the app people stay signed in unless they say no
  const inApp = useSyncExternalStore(noSubscribe, isInstalledApp, () => false);
  const [choice, setChoice] = useState<boolean | null>(null);
  const remember = choice ?? inApp;
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Show a success banner after /login?verified=true or /login?reset=true
  const done = useSyncExternalStore(
    noSubscribe,
    () => {
      const query = new URLSearchParams(window.location.search);
      return query.has("verified") ? "verified" : query.has("reset") ? "reset" : null;
    },
    () => null
  );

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

    if (!res.ok && res.code === "emailNotVerified") {
      savePendingVerification({
        email: email.trim(),
        emailSent: null,
        ownerToken: res.ownerToken ?? "",
      });
      router.push("/verify-email");
      return;
    }

    if (!res.ok) {
      setFormError(res.message);
      if (res.fieldErrors) setErrors((prev) => ({ ...prev, ...res.fieldErrors }));
      return;
    }

    router.push("/map");
  }

  return (
    <AuthShell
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
      {done && (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#cfe5c9] bg-[#eaf5e6] px-4 py-3 text-[13px] font-medium text-[#2f6d3b]"
        >
          <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
          {done === "verified"
            ? "Email verified. Sign in to continue."
            : "Your password is changed. Sign in with the new one."}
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
            onChange={(e) => setChoice(e.target.checked)}
            className="h-4 w-4 cursor-pointer rounded border-[#c3d4bf] accent-[#174c35]"
          />
          Remember me
        </label>

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary group w-full"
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