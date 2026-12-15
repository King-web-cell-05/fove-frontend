"use client";

import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { SEVERITY_PIN, type MapFilters, type Stage } from "@/lib/map";
import { getCategories, SEVERITIES, type Severity } from "@/lib/reports";
import { useLoad } from "@/lib/useLoad";

type Props = {
  filters: MapFilters;
  onChange: (filters: MapFilters) => void;
};

const selectClass =
  "min-h-11 w-full rounded-[10px] border border-[#c9d5c7] bg-white px-3 text-[15px] text-ink";

export default function FilterPanel({ filters, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const { data: categories } = useLoad(getCategories);
  const active = Object.values(filters).filter(Boolean).length;

  // Two pieces for the parent's row: the panel wraps below the buttons
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="map-filters"
        onClick={() => setOpen(!open)}
        className="btn min-h-11 bg-canvas px-4 text-brand shadow-[0_2px_12px_rgb(11_42_29/20%)] hover:bg-white"
      >
        <SlidersHorizontal size={16} aria-hidden="true" />
        Filters{active > 0 && ` (${active})`}
      </button>

      <div
        id="map-filters"
        hidden={!open}
        className="order-last w-[270px] space-y-3.5 rounded-2xl bg-canvas p-4 shadow-[0_8px_30px_rgb(11_42_29/18%)]"
      >
        <label className="block text-[13px] font-semibold">
          Hazard type
          <select
            className={`mt-1.5 ${selectClass}`}
            value={filters.categoryId}
            onChange={(event) => onChange({ ...filters, categoryId: event.target.value })}
          >
            <option value="">All types</option>
            {categories?.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-[13px] font-semibold">
          Severity
          <select
            className={`mt-1.5 ${selectClass}`}
            value={filters.severity}
            onChange={(event) =>
              onChange({ ...filters, severity: event.target.value as Severity | "" })
            }
          >
            <option value="">Any severity</option>
            {SEVERITIES.map(({ value }) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>

        <label className="block text-[13px] font-semibold">
          Status
          <select
            className={`mt-1.5 ${selectClass}`}
            value={filters.stage}
            onChange={(event) =>
              onChange({ ...filters, stage: event.target.value as Stage | "" })
            }
          >
            <option value="">All open hazards</option>
            <option value="Reported">Not verified</option>
            <option value="Verified">Verified</option>
            <option value="Resolved">Resolved</option>
          </select>
        </label>

        {active > 0 && (
          <button
            type="button"
            onClick={() => onChange({ categoryId: "", severity: "", stage: "" })}
            className="text-[14px] font-semibold text-brand underline underline-offset-4"
          >
            Clear filters
          </button>
        )}

        <div className="border-t border-line pt-3.5 text-[13px]">
          <p className="font-semibold">What the pins mean</p>
          <ul className="mt-2 grid grid-cols-2 gap-1.5 text-body">
            {SEVERITIES.map(({ value }) => (
              <li key={value} className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="rounded-full"
                  style={{
                    background: SEVERITY_PIN[value].color,
                    width: SEVERITY_PIN[value].size / 2,
                    height: SEVERITY_PIN[value].size / 2,
                  }}
                />
                {value}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-muted">
            A ring is not verified yet. A filled pin is verified.
          </p>
        </div>
      </div>
    </>
  );
}
