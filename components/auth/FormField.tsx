"use client";

import { useState, type InputHTMLAttributes, type ReactNode } from "react";
import { AlertCircle, Eye, EyeOff } from "lucide-react";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "className"> & {
  id: string;
  label: string;
  icon: ReactNode;
  error?: string;
  onValueChange: (value: string) => void;
  labelAside?: ReactNode;
  compact?: boolean;
};

export default function FormField({
  id,
  label,
  icon,
  error,
  type = "text",
  onValueChange,
  labelAside,
  compact = false,
  ...rest
}: Props) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  const inputType = isPassword && show ? "text" : type;

  return (
    <div className="min-w-0">
      <div className={`flex items-center justify-between ${compact ? "mb-1.5" : "mb-2"}`}>
        <label htmlFor={id} className="text-[13px] font-semibold text-[#1a3023]">
          {label}
        </label>
        {labelAside}
      </div>

      <div className="relative">
        <span
          className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 ${
            error ? "text-[#dc5d4d]" : "text-[#8d9b91]"
          }`}
        >
          {icon}
        </span>

        <input
          {...rest}
          id={id}
          type={inputType}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(e) => onValueChange(e.target.value)}
          className={`w-full rounded-xl border bg-white pl-11 text-[14px] text-[#0f1f18] outline-none transition duration-200 placeholder:text-[#a3b0a6] ${
            compact ? "py-3" : "py-3.5"
          } ${isPassword ? "pr-12" : "pr-4"} ${
            error
              ? "border-[#e8a39a] focus:border-[#dc5d4d] focus:ring-4 focus:ring-[rgba(220,93,77,0.12)]"
              : "border-[#dbe5d8] hover:border-[#c3d4bf] focus:border-[#2f7a4a] focus:ring-4 focus:ring-[rgba(47,122,74,0.12)]"
          }`}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-label={show ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-[#8d9b91] transition hover:bg-[#f0f5ee] hover:text-[#174c35]"
          >
            {show ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        )}
      </div>

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className={`flex items-center gap-1.5 text-[12px] font-medium text-[#c24535] ${
            compact ? "mt-1.5" : "mt-2"
          }`}
        >
          <AlertCircle size={13} className="shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}