"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2, Mail } from "lucide-react";
import AuthShell from "./AuthShell";
import FormField from "./FormField";
import { EMAIL_RE, resendVerification, verifyEmail } from "@/lib/auth";
import {
  clearPendingVerification,
  usePendingVerification,
  type PendingVerification,
} from "@/lib/pendingVerification";

type Notice = { tone: "success" | "error"; text: string };

const RESEND_SECONDS = 60;

export default function VerifyEmailForm() {
  const pending = usePendingVerification();

  // The saved email can only be read in the browser, so remount once it is known
  return (
    <VerifyEmailFields
      key={pending === undefined ? "loading" : "ready"}
      pending={pending ?? null}
    />
  );
}

function VerifyEmailFields({ pending }: { pending: PendingVerification | null }) {
  const router = useRouter();
  const emailFailed = pending?.emailSent === false;

  const [email, setEmail] = useState(pending?.email ?? "");
  const [code, setCode] = useState("");
  const [errors, setErrors] = useState<{ email?: string; code?: string }>({});
  const [notice, setNotice] = useState<Notice | null>(
    emailFailed
      ? {
          tone: "error",
          text: "Your account was created, but we couldn't send the code. Request a new one below.",
        }
      : pending?.emailSent === null
        ? {
            tone: "error",
            text: "Verify your email before signing in. If your code has expired, request a new one.",
          }
        : null
  );
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [wait, setWait] = useState(pending?.emailSent ? RESEND_SECONDS : 0);

  // Count down to the next allowed resend
  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  function emailError() {
    return EMAIL_RE.test(email.trim()) ? undefined : "Enter a valid email address.";
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    setNotice(null);

    const next = {
      email: emailError(),
      code: /^\d{6}$/.test(code) ? undefined : "Enter the 6-digit code.",
    };
    setErrors(next);
    if (next.email || next.code) return;

    setLoading(true);
    const res = await verifyEmail({ email: email.trim(), code });
    setLoading(false);

    if (!res.ok) {
      setNotice({ tone: "error", text: res.message });
      return;
    }

    clearPendingVerification();
    router.push("/login?verified=true");
  }

  async function onResend() {
    setNotice(null);
    const invalid = emailError();
    setErrors({ email: invalid });
    if (invalid) return;

    setResending(true);
    const res = await resendVerification({ email: email.trim() });
    setResending(false);

    if (res.ok) {
      setCode("");
      setWait(res.data.retryAfterSeconds);
      setNotice({
        tone: "success",
        text: "If this email is waiting to be verified, a new code is on its way. Older codes no longer work.",
      });
    } else {
      if (res.retryAfterSeconds) setWait(res.retryAfterSeconds);
      setNotice({ tone: "error", text: res.message });
    }
  }

  return (
    <AuthShell
      title="Check your"
      highlight="email."
      subtitle={
        pending?.emailSent ? (
          <>
            We sent a 6-digit code to{" "}
            <strong className="break-words font-semibold text-ink">{pending.email}</strong>.
            It expires in 5 minutes.
          </>
        ) : (
          "Enter your email and the 6-digit code we sent you. Codes expire after 5 minutes."
        )
      }
      footer={
        <>
          Wrong email or already verified?{" "}
          <Link href="/register" className="font-semibold text-brand hover:underline">
            Register again
          </Link>{" "}
          or{" "}
          <Link href="/login" className="font-semibold text-brand hover:underline">
            sign in
          </Link>
        </>
      }
    >
      {notice && (
        <div
          role={notice.tone === "error" ? "alert" : "status"}
          className={`mb-5 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-[13px] font-medium ${
            notice.tone === "error"
              ? "border-[#f1c9c3] bg-[#fdecea] text-[#b23d2e]"
              : "border-[#cfe5c9] bg-[#eaf5e6] text-[#2f6d3b]"
          }`}
        >
          {notice.tone === "error" ? (
            <AlertCircle size={17} className="mt-0.5 shrink-0" />
          ) : (
            <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
          )}
          {notice.text}
        </div>
      )}

      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {!pending && (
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
              setErrors((p) => ({ ...p, email: undefined }));
            }}
            error={errors.email}
          />
        )}

        <div>
          <label htmlFor="code" className="text-[13px] font-semibold text-ink">
            Verification code
          </label>
          <input
            id="code"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => {
              setCode(e.target.value.replace(/\D/g, ""));
              setErrors((p) => ({ ...p, code: undefined }));
            }}
            onPaste={(e) => {
              // Accept codes copied with spaces, which maxLength would cut short
              e.preventDefault();
              setCode(e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6));
            }}
            aria-invalid={!!errors.code}
            aria-describedby={errors.code ? "code-error" : undefined}
            className={`mt-1.5 w-full rounded-[10px] border bg-white py-3 text-center text-[26px] font-semibold tabular-nums tracking-[0.4em] indent-[0.4em] outline-none transition focus:ring-4 ${
              errors.code
                ? "border-[#e8a39a] focus:border-danger focus:ring-danger/10"
                : "border-[#c9d5c7] hover:border-[#a9bba7] focus:border-brand focus:ring-brand/10"
            }`}
          />
          {errors.code && (
            <p
              id="code-error"
              role="alert"
              className="mt-1 flex items-center gap-1.5 text-[12px] font-medium text-[#c24535]"
            >
              <AlertCircle size={13} className="shrink-0" />
              {errors.code}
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
              Verifying…
            </>
          ) : (
            <>
              Verify email
              <ArrowRight
                size={17}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onResend}
          disabled={resending || wait > 0}
          className="btn btn-secondary w-full tabular-nums"
        >
          {resending
            ? "Sending…"
            : wait > 0
              ? `Send a new code in ${wait}s`
              : "Send a new code"}
        </button>
      </form>
    </AuthShell>
  );
}
