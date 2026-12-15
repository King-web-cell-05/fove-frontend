"use client";

import { startTransition, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import AppShell from "@/components/dashboard/AppShell";
import { ErrorNotice, Loading } from "@/components/dashboard/Notices";
import { getCurrentUser } from "@/lib/auth";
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
import { AddPhotosButton, PhotoPreview } from "./photos";

// Top to bottom, so the first error on the page gets the focus.
// Each name is also the id of its input.
const FIELDS = [
  "title",
  "categoryId",
  "severity",
  "description",
  "latitude",
  "longitude",
  "roadName",
] as const;

type Errors = Partial<Record<(typeof FIELDS)[number], string>>;

// Check the session first, so nobody fills in the form only to be refused
async function loadForm() {
  const user = await getCurrentUser();
  return user.ok ? getCategories() : user;
}

function parseCoordinate(text: string) {
  const value = text.trim();
  return /^-?\d+(\.\d+)?$/.test(value) ? Number(value) : null;
}

function coordinateError(text: string, min: number, max: number) {
  if (!text.trim()) return "Choose a location on the map or type it here.";
  const value = parseCoordinate(text);
  if (value === null) return "Enter a number such as 6.5244.";
  if (value < min || value > max) return "Choose a location in Nigeria.";
}

/** The map opens this page as /reports/new#6.524400,3.379200 */
function startingPoint() {
  const match = /^#(-?\d+\.\d+),(-?\d+\.\d+)$/.exec(window.location.hash);
  return { latitude: match?.[1] ?? "", longitude: match?.[2] ?? "" };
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
          My reports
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
  const [start] = useState(startingPoint);
  const [latitude, setLatitude] = useState(start.latitude);
  const [longitude, setLongitude] = useState(start.longitude);
  const [roadName, setRoadName] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState<{ status: number; message: string } | null>(null);
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoProblem, setPhotoProblem] = useState<string | null>(null);
  /** What is happening right now, or null when idle */
  const [progress, setProgress] = useState<string | null>(null);

  const lat = parseCoordinate(latitude);
  const lng = parseCoordinate(longitude);
  const position =
    lat !== null && lng !== null && Math.abs(lat) <= 85 && Math.abs(lng) <= 180
      ? { latitude: lat, longitude: lng }
      : null;

  const clear = (...fields: (keyof Errors)[]) =>
    setErrors((old) => ({
      ...old,
      ...Object.fromEntries(fields.map((field) => [field, undefined])),
    }));

  function validate(): Errors {
    const found: Errors = {
      latitude: coordinateError(latitude, REPORT_AREA.south, REPORT_AREA.north),
      longitude: coordinateError(longitude, REPORT_AREA.west, REPORT_AREA.east),
    };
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
    if (showErrors(validate()) || !severity || lat === null || lng === null) return;

    setProgress("Submitting…");
    const res = await createReport({
      title: title.trim(),
      description: description.trim(),
      categoryId: Number(categoryId),
      severity,
      roadName: roadName.trim(),
      latitude: lat,
      longitude: lng,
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
    setFailure({ status: res.status, message: res.message });
    if (res.fieldErrors) showErrors(res.fieldErrors);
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
        latitude={latitude}
        longitude={longitude}
        position={position}
        errors={errors}
        onChange={(nextLatitude, nextLongitude) => {
          setLatitude(nextLatitude);
          setLongitude(nextLongitude);
          clear("latitude", "longitude");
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

        <button
          type="submit"
          disabled={progress !== null}
          className="btn btn-primary w-full sm:w-auto"
        >
          {progress && <Loader2 size={17} className="animate-spin" aria-hidden="true" />}
          {progress ?? "Submit report"}
        </button>
      </div>
    </form>
  );
}
