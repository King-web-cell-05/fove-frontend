"use client";

import { startTransition, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import AppShell from "@/components/dashboard/AppShell";
import { ErrorNotice, Loading } from "@/components/dashboard/Notices";
import { getCurrentUser } from "@/lib/auth";
import { getSameHazards, type SameHazard as Match } from "@/lib/map";
import { getPlaceName, readHash } from "@/lib/places";
import {
  createReport,
  getCategories,
  MAX_PHOTOS,
  REPORT_AREA,
  SEVERITIES,
  uploadPhotos,
  type Category,
  type Severity,
} from "@/lib/reports";
import { useLoad } from "@/lib/useLoad";
import { FieldError, inputClass, labelClass } from "./fields";
import LocationPicker from "./LocationPicker";
import type { Position } from "./HazardMap";
import { AddPhotosButton, PhotoPreview } from "./photos";
import SameHazard from "./SameHazard";

// Top to bottom, so the first error on the page gets the focus.
// Each name is also the id of its input.
const FIELDS = [
  "title",
  "categoryId",
  "severity",
  "description",
  "location",
  "roadName",
] as const;

type Errors = Partial<Record<(typeof FIELDS)[number], string>>;

// Check the session first, so nobody fills in the form only to be refused
async function loadForm() {
  const user = await getCurrentUser();
  return user.ok ? getCategories() : user;
}

function locationError(position: Position | null) {
  if (!position) return "Search for the place, use your location or tap the map.";
  const { latitude, longitude } = position;
  const { south, north, west, east } = REPORT_AREA;
  if (latitude < south || latitude > north || longitude < west || longitude > east) {
    return "Choose a place in Nigeria.";
  }
}

/** The road or area under the pin. Waits a moment, because the pin may still move. */
function usePlaceName(position: Position | null) {
  const [found, setFound] = useState<{ at: Position; name: string; detail: string } | null>(null);

  useEffect(() => {
    if (!position || locationError(position)) return;
    let current = true;
    const timer = setTimeout(async () => {
      const res = await getPlaceName(position);
      if (current && res.ok && res.data.name) {
        setFound({ at: position, name: res.data.name, detail: res.data.detail ?? "" });
      }
    }, 600);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [position]);

  return found?.at === position ? found : null;
}

/**
 * Next.js keeps this page in memory. The key gives a fresh form to everyone who
 * opens it from a link, while the browser's Back button still finds the draft.
 */
export default function ReportForm() {
  const { bfcacheId } = useRouter();
  const [sent, setSent] = useState(0);

  return (
    <ReportPage
      key={`${bfcacheId}-${sent}`}
      onSent={() => setSent((n) => n + 1)}
    />
  );
}

function ReportPage({ onSent }: { onSent: () => void }) {
  const { data: categories, error, retry } = useLoad(loadForm);

  return (
    <AppShell>
      <div className="mx-auto max-w-[720px]">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-[14px] font-semibold text-body hover:text-brand"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Dashboard
        </Link>
        <h1 className="mt-6 text-[clamp(2rem,4.4vw,3rem)]">
          Report a <span className="accent-serif text-brand">hazard.</span>
        </h1>
        <p className="mb-10 mt-3 max-w-[560px] text-[16px] text-body">
          Stop somewhere safe before you fill this in. Never report while driving.
        </p>

        {error && <ErrorNotice message={error.message} onRetry={retry} />}
        {!categories && !error && <Loading label="Loading the form…" />}
        {categories && <Form categories={categories} onSent={onSent} />}
      </div>
    </AppShell>
  );
}

type FormProps = {
  categories: Category[];
  /** Called once the report is saved, so that it can't be sent twice */
  onSent: () => void;
};

function Form({ categories, onSent }: FormProps) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [severity, setSeverity] = useState<Severity | null>(null);
  const [description, setDescription] = useState("");
  // Safe to read here: this form only appears in the browser, after loading
  const [position, setPosition] = useState<Position | null>(readHash);
  const place = usePlaceName(position);
  const [roadName, setRoadName] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState<{ status: number; message: string } | null>(null);
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoProblem, setPhotoProblem] = useState<string | null>(null);
  /** What is happening right now, or null when idle */
  const [progress, setProgress] = useState<string | null>(null);
  /** Known hazards that may be the same one. The user has to choose first. */
  const [matches, setMatches] = useState<Match[] | null>(null);

  const clear = (...fields: (keyof Errors)[]) =>
    setErrors((old) => ({
      ...old,
      ...Object.fromEntries(fields.map((field) => [field, undefined])),
    }));

  function validate(): Errors {
    const found: Errors = { location: locationError(position) };
    if (title.trim().length < 5) found.title = "Use at least 5 characters.";
    if (!categoryId) found.categoryId = "Choose a category.";
    if (!severity) found.severity = "Choose how severe the hazard is.";
    if (description.trim().length < 10) found.description = "Use at least 10 characters.";
    return found;
  }

  function showErrors(found: Errors) {
    setErrors(found);
    const first = FIELDS.find((field) => found[field]);
    if (first) document.getElementById(first)?.focus();
    return Boolean(first);
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setFailure(null);
    if (showErrors(validate()) || !position) return;

    setProgress("Checking for the same hazard…");
    // If this check fails, the report still matters more than a duplicate
    const same = await getSameHazards(position, Number(categoryId));
    if (same.ok && same.data.length > 0) {
      setProgress(null);
      setMatches(same.data);
      return;
    }
    await send();
  }

  async function send(hazardId?: string) {
    setFailure(null);
    if (showErrors(validate()) || !severity || !position) {
      setMatches(null);
      return;
    }

    setProgress("Submitting…");
    const res = await createReport({
      title: title.trim(),
      description: description.trim(),
      categoryId: Number(categoryId),
      severity,
      roadName: roadName.trim(),
      latitude: position.latitude,
      longitude: position.longitude,
      hazardId,
    });

    if (res.ok) {
      // The report is safe now. A failed photo can be added on the next page.
      const { failed } = await uploadPhotos(res.data.id, photos, setProgress);
      // Together, so that the empty form does not flash up before the next page
      startTransition(() => {
        router.push(
          `/reports/${res.data.id}?submitted=true${failed ? `&failedPhotos=${failed}` : ""}`
        );
        onSent();
      });
      return;
    }

    setProgress(null);
    setMatches(null);
    setFailure({ status: res.status, message: res.message });
    if (res.fieldErrors) {
      const { latitude, longitude, ...others } = res.fieldErrors;
      showErrors({ ...others, location: latitude ?? longitude });
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-8">
      <div>
        <label htmlFor="title" className={labelClass}>
          Title
        </label>
        <input
          id="title"
          maxLength={120}
          placeholder="Deep pothole near the bus stop"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            clear("title");
          }}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? "title-error" : undefined}
          className={inputClass(errors.title)}
        />
        <FieldError id="title-error" message={errors.title} />
      </div>

      <div>
        <label htmlFor="categoryId" className={labelClass}>
          Category
        </label>
        <select
          id="categoryId"
          value={categoryId}
          onChange={(event) => {
            setCategoryId(event.target.value);
            setMatches(null);
            clear("categoryId");
          }}
          aria-invalid={Boolean(errors.categoryId)}
          aria-describedby={errors.categoryId ? "categoryId-error" : undefined}
          className={inputClass(errors.categoryId)}
        >
          <option value="" disabled>
            Choose a category
          </option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <FieldError id="categoryId-error" message={errors.categoryId} />
      </div>

      <fieldset aria-describedby={errors.severity ? "severity-error" : undefined}>
        <legend className={labelClass}>Severity</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {SEVERITIES.map((option, index) => (
            <label
              key={option.value}
              className={`flex cursor-pointer items-start gap-3 rounded-[10px] border bg-white px-4 py-3 transition-colors has-[:checked]:border-brand has-[:checked]:bg-mist has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand/15 ${
                errors.severity
                  ? "border-[#e8a39a]"
                  : "border-[#c9d5c7] hover:border-[#a9bba7]"
              }`}
            >
              <input
                id={index === 0 ? "severity" : undefined}
                type="radio"
                name="severity"
                value={option.value}
                checked={severity === option.value}
                onChange={() => {
                  setSeverity(option.value);
                  clear("severity");
                }}
                className="mt-1.5 h-4 w-4 shrink-0 accent-brand"
              />
              <span>
                <span className="block text-[15px] font-semibold">{option.value}</span>
                <span className="block text-[14px] text-muted">{option.hint}</span>
              </span>
            </label>
          ))}
        </div>
        <FieldError id="severity-error" message={errors.severity} />
      </fieldset>

      <div>
        <label htmlFor="description" className={labelClass}>
          Description
        </label>
        <textarea
          id="description"
          rows={5}
          maxLength={2000}
          placeholder="What is wrong, how big is it, and which lane or side of the road is affected?"
          value={description}
          onChange={(event) => {
            setDescription(event.target.value);
            clear("description");
          }}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? "description-error" : undefined}
          className={`${inputClass(errors.description)} resize-y`}
        />
        <FieldError id="description-error" message={errors.description} />
      </div>

      <LocationPicker
        position={position}
        near={place && [place.name, place.detail].filter(Boolean).join(", ")}
        error={errors.location}
        onChange={({ latitude, longitude }) => {
          // Six decimals is about 10 cm, which is more than enough
          setPosition({
            latitude: Number(latitude.toFixed(6)),
            longitude: Number(longitude.toFixed(6)),
          });
          setMatches(null);
          clear("location");
        }}
      />

      <div>
        <label htmlFor="roadName" className={labelClass}>
          Road or street name{" "}
          <span className="font-normal text-muted">(optional)</span>
        </label>
        <input
          id="roadName"
          maxLength={200}
          placeholder="Ikorodu Road"
          value={roadName}
          onChange={(event) => {
            setRoadName(event.target.value);
            clear("roadName");
          }}
          aria-invalid={Boolean(errors.roadName)}
          aria-describedby={errors.roadName ? "roadName-error" : undefined}
          className={inputClass(errors.roadName)}
        />
        <FieldError id="roadName-error" message={errors.roadName} />
        {place && !roadName.trim() && (
          <button
            type="button"
            onClick={() => setRoadName(place.name.slice(0, 200))}
            className="mt-1 min-h-10 text-left text-[14px] font-semibold text-brand underline underline-offset-4"
          >
            Use “{place.name}”
          </button>
        )}
      </div>

      <fieldset>
        <legend className={labelClass}>
          Photos <span className="font-normal text-muted">(optional)</span>
        </legend>
        {photos.length > 0 && (
          <ul className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {photos.map((file, index) => (
              <li key={`${file.name}-${file.lastModified}-${index}`}>
                <PhotoPreview
                  file={file}
                  name={`photo ${index + 1}`}
                  onRemove={() => {
                    setPhotos(photos.filter((_, other) => other !== index));
                    setPhotoProblem(null);
                  }}
                />
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <AddPhotosButton
            room={MAX_PHOTOS - photos.length}
            disabled={progress !== null}
            onAdd={(files, problem) => {
              setPhotos([...photos, ...files]);
              setPhotoProblem(problem);
            }}
          />
          <p className="text-[14px] text-muted">
            Up to {MAX_PHOTOS} photos, 10 MB each
          </p>
        </div>
        <div role="status">
          <FieldError id="photos-error" message={photoProblem ?? undefined} />
        </div>
        <p className="mt-3 max-w-[560px] text-[14px] text-muted">
          We remove hidden details such as GPS position from your photos. Avoid
          showing faces or number plates.
        </p>
      </fieldset>

      <div className="border-t border-line pt-8">
        {failure?.status === 401 && (
          <ErrorNotice message="Your session has ended, but your report is still here.">
            <Link href="/login" target="_blank" className="underline underline-offset-4">
              Sign in using a new tab
            </Link>
            , then submit again.
          </ErrorNotice>
        )}
        {failure && failure.status !== 401 && <ErrorNotice message={failure.message} />}

        {matches && (
          <SameHazard
            matches={matches}
            busy={progress !== null}
            onJoin={send}
            onDifferent={() => send()}
          />
        )}
        {(!matches || progress) && (
          <button
            type="submit"
            disabled={progress !== null}
            className={`btn btn-primary w-full sm:w-auto ${matches ? "mt-5" : ""}`}
          >
            {progress && <Loader2 size={17} className="animate-spin" aria-hidden="true" />}
            {progress ?? "Submit report"}
          </button>
        )}
      </div>
    </form>
  );
}
