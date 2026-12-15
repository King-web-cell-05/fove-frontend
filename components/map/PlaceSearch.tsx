"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Loader2, MapPin, Search, X } from "lucide-react";
import { searchPlaces, type Place } from "@/lib/places";

type Props = {
  onPick: (place: Place) => void;
  className?: string;
};

export default function PlaceSearch({ onPick, className = "" }: Props) {
  const id = useId();
  const [text, setText] = useState("");
  const [places, setPlaces] = useState<Place[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** Goes up with every change, so that a slow old answer is ignored */
  const turn = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);

  function stop() {
    clearTimeout(timer.current);
    turn.current += 1;
    setSearching(false);
  }

  function onType(next: string) {
    stop();
    setText(next);
    setActive(-1);
    setMessage(null);

    const wanted = next.trim();
    if (wanted.length < 2) {
      setPlaces([]);
      setOpen(false);
      return;
    }

    // Wait for a short pause in typing, to be kind to the free search service
    const mine = turn.current;
    setSearching(true);
    timer.current = setTimeout(async () => {
      const res = await searchPlaces(wanted);
      if (mine !== turn.current) return;
      setSearching(false);
      setPlaces(res.ok ? res.data : []);
      setMessage(
        !res.ok
          ? res.message
          : res.data.length === 0
            ? "No place found in Nigeria. Check the spelling or try a nearby area."
            : null
      );
      setOpen(true);
    }, 350);
  }

  function pick(place: Place) {
    stop();
    setText(place.name);
    setOpen(false);
    input.current?.blur();
    onPick(place);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") setOpen(false);
    if (!open || places.length === 0) return;

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((active + step + places.length) % places.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      pick(places[Math.max(active, 0)]);
    }
  }

  return (
    <div
      className={`relative text-ink ${className}`}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <div className="flex h-12 items-center gap-2.5 rounded-xl bg-white pl-4 pr-1.5 shadow-[0_2px_12px_rgb(11_42_29/20%)] focus-within:ring-2 focus-within:ring-brand">
        {searching ? (
          <Loader2 size={18} className="shrink-0 animate-spin text-brand" aria-hidden="true" />
        ) : (
          <Search size={18} className="shrink-0 text-brand" aria-hidden="true" />
        )}
        <input
          ref={input}
          type="text"
          role="combobox"
          aria-label="Search for a place"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${id}-${active}` : undefined}
          autoComplete="off"
          enterKeyHint="search"
          maxLength={100}
          placeholder="Search a place or road"
          value={text}
          onChange={(event) => onType(event.target.value)}
          onFocus={() => setOpen(places.length > 0)}
          onKeyDown={onKeyDown}
          className="h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted"
        />
        {text && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              onType("");
              input.current?.focus();
            }}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-muted hover:bg-mist"
          >
            <X size={17} aria-hidden="true" />
          </button>
        )}
      </div>

      <div
        hidden={!open}
        className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-xl bg-white shadow-[0_12px_36px_rgb(11_42_29/24%)]"
      >
        <ul id={`${id}-list`} role="listbox" aria-label="Places">
          {places.map((place, index) => (
            <li
              key={`${place.latitude},${place.longitude}`}
              id={`${id}-${index}`}
              role="option"
              aria-selected={index === active}
              // Keeps the focus in the search box until the click is done
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setActive(index)}
              onClick={() => pick(place)}
              className="flex cursor-pointer items-start gap-3 px-4 py-2.5 aria-selected:bg-mist"
            >
              <MapPin size={16} className="mt-1 shrink-0 text-muted" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block truncate text-[15px] font-semibold">{place.name}</span>
                <span className="block truncate text-[13px] text-muted">{place.detail}</span>
              </span>
            </li>
          ))}
        </ul>
        <p role="status" className={message ? "px-4 py-3 text-[14px] text-body" : "sr-only"}>
          {message}
        </p>
      </div>
    </div>
  );
}
