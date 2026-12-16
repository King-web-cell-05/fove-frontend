"use client";

import { Lock } from "lucide-react";
import FormField from "./FormField";

export type PasswordErrors = { password?: string; confirmPassword?: string };

// These four rules match the password settings in the API (Program.cs)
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

export function checkNewPassword(password: string, confirmPassword: string) {
  const e: PasswordErrors = {};

  if (!password) e.password = "Create a password.";
  else if (password.length < 8) e.password = "Use at least 8 characters.";
  else if (strength(password).score < 4)
    e.password = "Include an uppercase letter, a lowercase letter, a number and a symbol.";

  if (!confirmPassword) e.confirmPassword = "Confirm your password.";
  else if (confirmPassword !== password) e.confirmPassword = "Passwords do not match.";

  return e;
}

type Props = {
  label?: string;
  password: string;
  confirmPassword: string;
  errors: PasswordErrors;
  onPassword: (value: string) => void;
  onConfirmPassword: (value: string) => void;
};

export default function NewPasswordFields({
  label = "Password",
  password,
  confirmPassword,
  errors,
  onPassword,
  onConfirmPassword,
}: Props) {
  const s = strength(password);

  return (
    <>
      <div>
        <FormField
          id="password"
          name="password"
          type="password"
          label={label}
          placeholder="8+ characters, mixed case, number, symbol"
          autoComplete="new-password"
          icon={<Lock size={17} />}
          value={password}
          onValueChange={onPassword}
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
        onValueChange={onConfirmPassword}
        error={errors.confirmPassword}
      />
    </>
  );
}
