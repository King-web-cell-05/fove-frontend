import type { ReactNode } from "react";
import Image from "next/image";

export type StripPhoto = {
  title: string;
  /** The page that opens when the photo is pressed */
  href: string;
  imageUrl: string;
  /** Shown before the credit, for example the distance */
  note?: ReactNode;
  sourceUrl: string;
  author: string;
  license: string;
  licenseUrl: string | null;
};

/** A row of photos with the credit that their licences ask for. */
export default function PhotoStrip({ label, photos }: { label: string; photos: StripPhoto[] }) {
  return (
    <ul
      aria-label={label}
      tabIndex={0}
      className="relative -mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:thin]"
    >
      {photos.map((photo) => (
        <li key={photo.sourceUrl} className="w-[220px] shrink-0 snap-start">
          <a
            href={photo.href}
            target="_blank"
            rel="noreferrer"
            className="group relative block h-[150px] overflow-hidden rounded-xl bg-mist"
          >
            {/* Wikimedia already sends a small version */}
            <Image
              src={photo.imageUrl}
              alt={photo.title}
              fill
              unoptimized
              sizes="220px"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </a>
          <p className="mt-2 truncate text-[14px] font-semibold" title={photo.title}>
            {photo.title}
          </p>
          <p className="break-words text-[12px] leading-snug text-muted">
            {photo.note}
            <a
              href={photo.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2"
              title={`Photo by ${photo.author}`}
            >
              {photo.author}
            </a>
            {", "}
            {photo.licenseUrl ? (
              <a
                href={photo.licenseUrl}
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-2"
              >
                {photo.license}
              </a>
            ) : (
              photo.license
            )}
          </p>
        </li>
      ))}
    </ul>
  );
}
