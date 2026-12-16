import { AlertCircle } from "lucide-react";

type Props = {
  label: string;
  length: number;
  value: string;
  onValueChange: (value: string) => void;
  error?: string;
};

/** For the codes we email */
export default function CodeField({ label, length, value, onValueChange, error }: Props) {
  return (
    <div>
      <label htmlFor="code" className="text-[13px] font-semibold text-ink">
        {label}
      </label>
      <input
        id="code"
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={length}
        value={value}
        onChange={(e) => onValueChange(e.target.value.replace(/\D/g, ""))}
        onPaste={(e) => {
          // Accept codes copied with spaces, which maxLength would cut short
          e.preventDefault();
          onValueChange(
            e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length)
          );
        }}
        aria-invalid={!!error}
        aria-describedby={error ? "code-error" : undefined}
        className={`mt-1.5 w-full rounded-[10px] border bg-white py-3 text-center text-[26px] font-semibold tabular-nums outline-none transition focus:ring-4 ${
          length > 6 ? "tracking-[0.25em] indent-[0.25em]" : "tracking-[0.4em] indent-[0.4em]"
        } ${
          error
            ? "border-[#e8a39a] focus:border-danger focus:ring-danger/10"
            : "border-[#c9d5c7] hover:border-[#a9bba7] focus:border-brand focus:ring-brand/10"
        }`}
      />
      {error && (
        <p
          id="code-error"
          role="alert"
          className="mt-1 flex items-center gap-1.5 text-[12px] font-medium text-[#c24535]"
        >
          <AlertCircle size={13} className="shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
