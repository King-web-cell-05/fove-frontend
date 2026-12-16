"use client";

import { useEffect, useRef, useState } from "react";
import { divIcon, type Marker as LeafletMarker } from "leaflet";
import { Marker, useMap, useMapEvents } from "react-leaflet";

export type Travel = {
  latitude: number;
  longitude: number;
  /** 0 is north, 90 is east */
  heading: number | null;
  /** Metres a second */
  speed: number;
  /** Milliseconds until the next position, so the arrow glides instead of jumping */
  every: number;
};

const arrow = divIcon({
  className: "",
  iconSize: [56, 56],
  html: `<svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true" style="display:block;filter:drop-shadow(0 3px 5px rgb(11 42 29 / 45%))">
    <circle cx="28" cy="28" r="26" fill="#1d5fd0" opacity=".16"/>
    <path d="M28 9 43 43.5 28 36 13 43.5Z" fill="#1d5fd0" stroke="#fff" stroke-width="3.5" stroke-linejoin="round"/>
  </svg>`,
});

/** Closer in town, further out on a fast road */
const zoomFor = (speed: number) => (speed > 24 ? 15 : speed > 12 ? 16 : 17);

/** An arrow that glides along the road, and a map that moves with it. */
export default function Traveller({
  travel,
  follow,
  onLeave,
}: {
  travel: Travel;
  follow: boolean;
  /** The user moved the map to look at something else */
  onLeave: () => void;
}) {
  const map = useMap();
  // Leaflet moves the marker from here on, many times a second
  const [first] = useState<[number, number]>([travel.latitude, travel.longitude]);
  const marker = useRef<LeafletMarker>(null);
  const shown = useRef({ ...travel, heading: travel.heading ?? 0 });
  const wantedZoom = useRef<number | null>(null);
  const ownZoom = useRef<number | null>(null);

  useMapEvents({
    dragstart: onLeave,
    zoomend: () => {
      // The user zoomed, so keep what they chose
      if (wantedZoom.current !== null && map.getZoom() !== wantedZoom.current) {
        ownZoom.current = map.getZoom();
        wantedZoom.current = map.getZoom();
      }
    },
  });

  // Two fingers on a trackpad also move the map
  useEffect(() => {
    const container = map.getContainer();
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && event.deltaMode === 0 && event.deltaX !== 0) onLeave();
    };
    container.addEventListener("wheel", onWheel, { capture: true, passive: true });
    return () => container.removeEventListener("wheel", onWheel, { capture: true });
  }, [map, onLeave]);

  useEffect(() => {
    const from = shown.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const heading = travel.heading ?? from.heading;
    // Turn the short way: from 350 to 10 degrees is 20, not 340
    const turn = ((heading - from.heading + 540) % 360) - 180;
    const begin = performance.now();
    let frame = 0;

    function draw(now: number) {
      const part = still ? 1 : Math.min(1, Math.max(0, (now - begin) / travel.every));
      const next = {
        ...travel,
        latitude: from.latitude + (travel.latitude - from.latitude) * part,
        longitude: from.longitude + (travel.longitude - from.longitude) * part,
        // Corners look better when the arrow turns faster than it moves
        heading: from.heading + turn * Math.min(1, part * 2),
      };
      shown.current = next;
      marker.current?.setLatLng([next.latitude, next.longitude]);
      const image = marker.current?.getElement()?.querySelector("svg");
      if (image) image.style.rotate = `${next.heading}deg`;
      if (part < 1) frame = requestAnimationFrame(draw);
    }
    draw(begin);
    return () => cancelAnimationFrame(frame);
  }, [travel]);

  useEffect(() => {
    if (!follow) {
      wantedZoom.current = null;
      ownZoom.current = null;
      return;
    }

    const { x: width, y: height } = map.getSize();
    const phone = width < 640;
    // The part of the map that the cards leave free
    const left = phone ? 0 : 416;
    const top = phone ? 130 : 0;
    const bottom = phone ? 190 : 0;
    const zoom = ownZoom.current ?? zoomFor(travel.speed);
    const angle = ((travel.heading ?? 0) * Math.PI) / 180;
    // More room in front of the arrow than behind it
    const lead =
      travel.heading === null ? 0 : Math.min(width - left, height - top - bottom) * 0.18;

    const middle = map
      .project([travel.latitude, travel.longitude], zoom)
      .subtract([left / 2, (top - bottom) / 2])
      .add([Math.sin(angle) * lead, -Math.cos(angle) * lead]);

    if (wantedZoom.current === zoom && map.getZoom() === zoom) {
      const move = middle.subtract(map.project(map.getCenter(), zoom));
      if (Math.abs(move.x) < width && Math.abs(move.y) < height) {
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        map.panBy(move, {
          animate: !still,
          duration: travel.every / 1000,
          // The same steady speed as the arrow
          easeLinearity: 1,
          noMoveStart: true,
        });
        return;
      }
    }
    const isFirst = wantedZoom.current === null;
    wantedZoom.current = zoom;
    map.setView(map.unproject(middle, zoom), zoom, { animate: !isFirst });
  }, [map, follow, travel]);

  return (
    <Marker
      ref={marker}
      position={first}
      icon={arrow}
      interactive={false}
      keyboard={false}
      zIndexOffset={3000}
      alt="You"
    />
  );
}
