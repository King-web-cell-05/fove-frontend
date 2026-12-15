"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, X } from "lucide-react";
import { MAX_PHOTOS } from "@/lib/reports";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 10 * 1024 * 1024;

/** Splits a selection into usable photos and one message about the rest. */
function checkFiles(files: File[], room: number) {
  const readable = files.filter((file) => TYPES.includes(file.type));
  const small = readable.filter((file) => file.size <= MAX_BYTES);

  const problems = [];
  if (readable.length < files.length) problems.push("Use JPEG, PNG or WebP photos.");
  if (small.length < readable.length) problems.push("Photos must be 10 MB or smaller.");
  if (small.length > room) problems.push(`A report can have up to ${MAX_PHOTOS} photos.`);

  return { accepted: small.slice(0, room), problem: problems.join(" ") || null };
}

export function AddPhotosButton({
  room,
  disabled,
  label = "Add photos",
  onAdd,
}: {
  /** How many more photos fit */
  room: number;
  disabled?: boolean;
  label?: string;
  onAdd: (files: File[], problem: string | null) => void;
}) {
  const input = useRef<HTMLInputElement>(null);

  return (
    <>
      <input
        ref={input}
        type="file"
        accept={TYPES.join(",")}
        multiple
        hidden
        aria-label="Photos"
        onChange={(event) => {
          const { accepted, problem } = checkFiles([...(event.target.files ?? [])], room);
          // Lets the same file be chosen again after removing it
          event.target.value = "";
          onAdd(accepted, problem);
        }}
      />
      <button
        type="button"
        disabled={disabled || room <= 0}
        onClick={() => input.current?.click()}
        className="btn btn-secondary min-h-11 px-4"
      >
        <ImagePlus size={16} aria-hidden="true" />
        {label}
      </button>
    </>
  );
}

/** Shows a chosen photo before it is uploaded. */
export function PhotoPreview({
  file,
  name,
  onRemove,
}: {
  file: File;
  name: string;
  onRemove: () => void;
}) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    const reader = new FileReader();
    reader.onload = () => setUrl(reader.result as string);
    reader.readAsDataURL(file);
    return () => {
      reader.onload = null;
    };
  }, [file]);

  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-[10px] border border-line bg-mist">
      {url && <Image src={url} alt={name} fill unoptimized className="object-cover" />}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${name}`}
        className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full bg-night/80 text-white hover:bg-night"
      >
        <X size={17} aria-hidden="true" />
      </button>
    </div>
  );
}
