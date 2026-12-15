"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useLayoutEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  useMap,
  type MapContainerProps,
} from "react-leaflet";

/**
 * Leaflet zooms on every scroll, so two fingers on a laptop trackpad could never
 * move the map. Here two fingers move it. Pinching and a mouse wheel still zoom.
 */
function TrackpadMove() {
  const map = useMap();

  useEffect(() => {
    // Maps inside a page leave scrolling to the page
    if (!map.options.scrollWheelZoom) return;

    const container = map.getContainer();
    let lastSwipe = 0;

    function onWheel(event: WheelEvent) {
      // Browsers report a pinch as Ctrl + wheel
      if (event.ctrlKey || event.deltaMode !== WheelEvent.DOM_DELTA_PIXEL) return;

      // A mouse wheel only turns in whole steps of 120
      const step = (event as WheelEvent & { wheelDeltaY?: number }).wheelDeltaY ?? 0;
      const swiping =
        event.timeStamp - lastSwipe < 250 || event.deltaX !== 0 || step % 120 !== 0;
      if (!swiping) return;

      lastSwipe = event.timeStamp;
      event.preventDefault();
      event.stopImmediatePropagation();
      map.panBy([event.deltaX, event.deltaY], { animate: false });
    }

    container.addEventListener("wheel", onWheel, { capture: true, passive: false });
    return () => container.removeEventListener("wheel", onWheel, { capture: true });
  }, [map]);

  return null;
}

/**
 * The base of every map in FOVE.
 *
 * Next.js keeps a page in memory when you leave it, but Leaflet destroys its
 * map at that moment and cannot use it again. Changing the key when the page is
 * hidden gives the next visit a new map.
 */
export default function MapFrame({ children, ...options }: MapContainerProps) {
  const [visit, setVisit] = useState(0);

  useLayoutEffect(() => () => setVisit((n) => n + 1), []);

  return (
    <MapContainer
      key={visit}
      className="isolate h-full w-full"
      // A quick drag glides a little instead of flying to another country
      inertiaMaxSpeed={1200}
      {...options}
    >
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        maxZoom={19}
      />
      <TrackpadMove />
      {children}
    </MapContainer>
  );
}
