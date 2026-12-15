import { AlertCircle } from "lucide-react";

export const labelClass = "mb-2 block text-[14px] font-semibold text-ink";

export const inputClass = (error?: string) =>
  `w-full min-h-12 rounded-[10px] border bg-white px-4 py-3 text-[16px] text-ink outline-none transition-colors placeholder:text-[#87958b] focus:ring-4 ${
    error
      ? "border-[#e8a39a] focus:border-danger focus:ring-danger/15"
      : "border-[#c9d5c7] hover:border-[#a9bba7] focus:border-brand focus:ring-brand/15"
  }`;

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p
      id={id}
      className="mt-1.5 flex items-start gap-1.5 text-[13px] font-medium text-[#c24535]"
    >
      <AlertCircle size={14} aria-hidden="true" className="mt-1 shrink-0" />
      {message}
    </p>
  );
}
