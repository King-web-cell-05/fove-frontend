
"use client";

import {
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";

import {
  AlertCircle,
  Eye,
  EyeOff,
} from "lucide-react";

type Props = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "onChange" | "className"
> & {
  id: string;
  label: string;
  icon: ReactNode;
  error?: string;
  onValueChange: (value: string) => void;
  labelAside?: ReactNode;
};

export default function FormField({
  id,
  label,
  icon,
  error,
  type = "text",
  onValueChange,
  labelAside,
  ...rest
}: Props) {
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === "password";
  const inputType =
    isPassword && showPassword ? "text" : type;

  const hasError = Boolean(error);

  return (
    <div className="min-w-0 w-full">

      {/* Field label */}
      <div className="mb-[var(--label-mb,0.375rem)] flex items-center justify-between gap-3">
        <label
          htmlFor={id}
          className="text-[13px] font-semibold text-[#1a3023]"
        >
          {label}
        </label>

        {labelAside && (
          <div className="shrink-0">
            {labelAside}
          </div>
        )}
      </div>

      {/* Input wrapper */}
      <div className="relative">

        {/* Leading icon */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-4 top-1/2 grid -translate-y-1/2 place-items-center transition-colors duration-200 ${
            hasError
              ? "text-[#dc5d4d]"
              : "text-[#8d9b91]"
          }`}
        >
          {icon}
        </span>

        {/* Input */}
        <input
          {...rest}
          id={id}
          type={inputType}
          aria-invalid={hasError}
          aria-describedby={
            hasError ? `${id}-error` : rest["aria-describedby"]
          }
          onChange={(event) =>
            onValueChange(event.target.value)
          }
          className={`w-full rounded-[10px] border bg-white py-[var(--field-py,0.75rem)] pl-11 text-[16px] sm:text-[14px] text-[#0f1f18] outline-none transition-all duration-200 placeholder:text-[#87958b] ${
            isPassword ? "pr-12" : "pr-4"
          } ${
            hasError
              ? "border-[#e8a39a] focus:border-[#dc5d4d] focus:ring-4 focus:ring-[rgba(220,93,77,0.12)]"
              : "border-[#c9d5c7] hover:border-[#a9bba7] focus:border-brand focus:ring-4 focus:ring-[rgba(47,122,74,0.12)]"
          }`}
        />

        {/* Password visibility toggle */}
        {isPassword && (
          <button
            type="button"
            onClick={() =>
              setShowPassword((previous) => !previous)
            }
            aria-label={
              showPassword ? "Hide password" : "Show password"
            }
            aria-pressed={showPassword}
            className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-[#8d9b91] outline-none transition-colors duration-200 hover:bg-[#f0f5ee] hover:text-[#174c35] focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
          >
            {showPassword ? (
              <EyeOff size={17} aria-hidden="true" />
            ) : (
              <Eye size={17} aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {/* Validation error */}
      {hasError && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 flex items-start gap-1.5 text-[12px] font-medium leading-5 text-[#c24535]"
        >
          <AlertCircle
            size={13}
            aria-hidden="true"
            className="mt-0.5 shrink-0"
          />

          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
