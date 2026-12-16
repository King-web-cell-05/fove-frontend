"use client";

import { useState } from "react";
import { confirmHazard, type MapHazard } from "@/lib/map";

type Props = {
  hazard: MapHazard;
  /** Called after an answer was saved */
  onSaved?: () => void;
};

const people = (count: number) => `${count} ${count === 1 ? "person says" : "people say"}`;

/** Lets people say whether a hazard is still on the road. */
export default function StillThere({ hazard, onSaved }: Props) {
  const [answer, setAnswer] = useState(hazard.myAnswer);
  const [counts, setCounts] = useState({
    stillThere: hazard.stillThere,
    gone: hazard.gone,
    mayBeFixed: hazard.mayBeFixed,
  });
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function save(stillThere: boolean) {
    setSaving(true);
    setProblem(null);
    const res = await confirmHazard(hazard.id, stillThere);
    setSaving(false);
    if (!res.ok) {
      setProblem(res.message);
      return;
    }
    setAnswer(stillThere);
    setCounts(res.data);
    onSaved?.();
  }

  const said = [
    counts.stillThere > 0 && `${people(counts.stillThere)} it is still there`,
    counts.gone > 0 && `${people(counts.gone)} it is fixed`,
  ].filter(Boolean);

  return (
    <div role="group" aria-label={`Is this ${hazard.category.toLowerCase()} still there?`}>
      <p className="text-[14px] font-semibold">Is it still there?</p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {[
          { value: true, label: "Still there" },
          { value: false, label: "It's fixed" },
        ].map(({ value, label }) => (
          <button
            key={label}
            type="button"
            disabled={saving}
            aria-pressed={answer === value}
            onClick={() => save(value)}
            className="min-h-11 rounded-[10px] border border-[#c9d5c7] bg-white px-3 text-[14px] font-semibold text-brand hover:border-brand disabled:opacity-60 aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white"
          >
            {label}
          </button>
        ))}
      </div>
      <p role="status" className="mt-2 text-[13px] text-muted">
        {said.length > 0 ? `${said.join(", ")}. ` : "Answer only if you saw it yourself. "}
        {counts.mayBeFixed && "Our team has not confirmed the repair yet."}
      </p>
      {problem && (
        <p role="alert" className="mt-1 text-[14px] font-medium text-[#b23d2e]">
          {problem}
        </p>
      )}
    </div>
  );
}
