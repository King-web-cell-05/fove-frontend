"use client";

import "leaflet/dist/leaflet.css";
import { useLayoutEffect, useState } from "react";
import { MapContainer, TileLayer, type MapContainerProps } from "react-leaflet";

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
    <MapContainer key={visit} className="isolate h-full w-full" {...options}>
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        maxZoom={19}
      />
      {children}
    </MapContainer>
  );
}
