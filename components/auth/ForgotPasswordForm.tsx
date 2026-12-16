"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2, Mail } from "lucide-react";
import { EMAIL_RE, forgotPassword, resetPassword } from "@/lib/auth";
import AuthShell from "./AuthShell";
import CodeField from "./CodeField";
import FormField from "./FormField";
import NewPasswordFields, { checkNewPassword, type PasswordErrors } from "./NewPasswordFields";

type Notice = { tone: "success" | "error"; text: string };
type Errors = PasswordErrors & { email?: string; code?: string };

const linkClass = "font-semibold text-brand hover:underline";

export default function ForgotPasswordForm() {
  const router = useRouter();

  const [step, setStep] = useState<"email" | "reset">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState<Notice | null>(null);
  const [sending, setSending] = useState(false);
  const [saving, setSaving] = useState(false);
  const [wait, setWait] = useState(0);

  const clear = (key: keyof Errors) => setErrors((p) => ({ ...p, [key]: undefined }));

  // Count down to the next allowed code
  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const emailError = () =>
    EMAIL_RE.test(email.trim()) ? undefined : "Enter a valid email address.";

  async function send() {
    setNotice(null);
    const invalid = emailError();
    setErrors({ email: invalid });
    if (invalid) return;

    setSending(true);
    const res = await forgotPassword({ email: email.trim() });
    setSending(false);

    if (res.ok) {
      setStep("reset");
      setCode("");
      setWait(res.data.retryAfterSeconds);
      setNotice({
        tone: "success",
        text: "If this email has a verified account, a code is on its way. It can take a minute, so check your spam folder too.",
      });
    } else {
      if (res.retryAfterSeconds) setWait(res.retryAfterSeconds);
      setNotice({ tone: "error", text: res.message });
    }
  }

  async function save() {
    setNotice(null);
    const next: Errors = {
      email: emailError(),
      code: /^\d{8}$/.test(code) ? undefined : "Enter the 8-digit code.",
      ...checkNewPassword(password, confirmPassword),
    };
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;

    setSaving(true);
    const res = await resetPassword({ email: email.trim(), code, password, confirmPassword });
    setSaving(false);

    if (!res.ok) {
      setNotice({ tone: "error", text: res.message });
      if (res.fieldErrors) setErrors(res.fieldErrors);
      return;
    }

    // Replaces this page, so Back does not return to a used code
    router.replace("/login?reset=true");
  }

  function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    void (step === "email" ? send() : save());
  }

  return (
    <AuthShell
      title={step === "email" ? "Forgot your" : "Choose a new"}
      highlight={step === "email" ? "password?" : "password."}
      subtitle={
        step === "email"
          ? "Enter the email address of your account. We'll send you a code to choose a new password."
          : "Enter the 8-digit code from our email. Codes expire after 10 minutes."
      }
      footer={
        <>
          Remembered it?{" "}
          <Link href="/login" className={linkClass}>
            Sign in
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
            <AlertCircle size={17} aria-hidden="true" className="mt-0.5 shrink-0" />
          ) : (
            <CheckCircle2 size={17} aria-hidden="true" className="mt-0.5 shrink-0" />
          )}
          {notice.text}
        </div>
      )}

      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <FormField
          id="email"
          name="email"
          type="email"
          label="Email address"
          placeholder="you@example.com"
          autoComplete="username"
          icon={<Mail size={17} />}
          value={email}
          onValueChange={(v) => {
            setEmail(v);
            clear("email");
          }}
          error={errors.email}
        />

        {step === "reset" && (
          <>
            <CodeField
              label="Code"
              length={8}
              value={code}
              onValueChange={(v) => {
                setCode(v);
                clear("code");
              }}
              error={errors.code}
            />
            <NewPasswordFields
              label="New password"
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
          </>
        )}

        {step === "email" ? (
          <>
            <button
              type="submit"
              disabled={sending || wait > 0}
              className="btn btn-primary w-full tabular-nums"
            >
              {sending ? (
                <>
                  <Loader2 size={17} aria-hidden="true" className="animate-spin" />
                  Sending…
                </>
              ) : wait > 0 ? (
                `Send a code in ${wait}s`
              ) : (
                <>
                  Send code
                  <ArrowRight size={17} aria-hidden="true" />
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setStep("reset");
                setNotice(null);
                setErrors({});
              }}
              className={`min-h-10 w-full text-[14px] ${linkClass}`}
            >
              I already have a code
            </button>
          </>
        ) : (
          <>
            <button type="submit" disabled={saving} className="btn btn-primary w-full">
              {saving ? (
                <>
                  <Loader2 size={17} aria-hidden="true" className="animate-spin" />
                  Saving…
                </>
              ) : (
                <>
                  Save new password
                  <ArrowRight size={17} aria-hidden="true" />
                </>
              )}
            </button>
            <button
              type="button"
              onClick={send}
              disabled={sending || wait > 0}
              className="btn btn-secondary w-full tabular-nums"
            >
              {sending ? "Sending…" : wait > 0 ? `Send a new code in ${wait}s` : "Send a new code"}
            </button>
          </>
        )}
      </form>
    </AuthShell>
  );
}
