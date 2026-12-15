"use client";

import { useState } from "react";
import Image from "next/image";
import { ErrorNotice } from "@/components/dashboard/Notices";
import { MAX_PHOTOS, photoUrl, uploadPhotos, type ReportDetails } from "@/lib/reports";
import { AddPhotosButton } from "./photos";

export default function ReportPhotos({
  report,
  onChanged,
}: {
  report: ReportDetails;
  onChanged: () => void;
}) {
  const [progress, setProgress] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const { photos } = report;
  const closed = report.status === "Resolved" || report.status === "Rejected";
  const room = MAX_PHOTOS - photos.length;

  async function add(files: File[], fileProblem: string | null) {
    setProblem(fileProblem);
    if (files.length === 0) return;

    const { failed, message } = await uploadPhotos(report.id, files, setProgress);
    setProgress(null);
    if (message) setProblem(message);
    if (failed < files.length) onChanged();
  }

  if (closed && photos.length === 0) return null;

  return (
    <section aria-labelledby="photos-heading" className="mt-12">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <h2 id="photos-heading" className="text-[20px]">
          Photos
        </h2>
        {!closed && room > 0 && (
          <AddPhotosButton
            room={room}
            disabled={progress !== null}
            label={progress ?? "Add photos"}
            onAdd={add}
          />
        )}
      </div>

      {problem && <ErrorNotice message={problem} />}

      {photos.length === 0 ? (
        <p className="border-y border-line py-6 text-[15px] text-body">
          No photos yet. You can add up to {MAX_PHOTOS}.
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {photos.map((photo, index) => (
            <li key={photo.id}>
              <a
                href={photoUrl(report.id, photo.id)}
                target="_blank"
                rel="noreferrer"
                className="relative block aspect-[4/3] overflow-hidden rounded-[10px] border border-line bg-mist"
              >
                <Image
                  src={photoUrl(report.id, photo.id)}
                  alt={`Photo ${index + 1} of ${report.title}`}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
