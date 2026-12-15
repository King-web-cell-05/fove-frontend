"use client";

import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import { divIcon } from "leaflet";
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";

export type Position = { latitude: number; longitude: number };

type Props = {
  position: Position | null;
  /** Leave out for a map that only shows the position */
  onPick?: (position: Position) => void;
  /** A new object here moves the map in close, e.g. after finding the user */
  focus?: Position | null;
};

const NIGERIA: [number, number] = [9.08, 8.68];

export const pin = divIcon({
  className: "",
  iconSize: [34, 44],
  iconAnchor: [17, 43],
  html: `<svg width="34" height="44" viewBox="0 0 34 44" aria-hidden="true">
    <path d="M17 1.5C8.4 1.5 1.5 8.3 1.5 16.8 1.5 28 17 42.5 17 42.5S32.5 28 32.5 16.8C32.5 8.3 25.6 1.5 17 1.5Z" fill="#174c35" stroke="#fff" stroke-width="2"/>
    <circle cx="17" cy="16.5" r="5.5" fill="#b7f56a"/>
  </svg>`,
});

function PickOnClick({ onPick }: { onPick: (position: Position) => void }) {
  useMapEvents({
    click: ({ latlng }) =>
      onPick({ latitude: latlng.lat, longitude: latlng.lng }),
  });
  return null;
}

function Follow({ position, focus }: Pick<Props, "position" | "focus">) {
  const map = useMap();
  const latitude = position?.latitude;
  const longitude = position?.longitude;

  // Keep a typed position in view
  useEffect(() => {
    if (latitude === undefined || longitude === undefined) return;
    if (!map.getBounds().contains([latitude, longitude])) {
      map.panTo([latitude, longitude]);
    }
  }, [map, latitude, longitude]);

  useEffect(() => {
    if (focus) map.setView([focus.latitude, focus.longitude], 16);
  }, [map, focus]);

  return null;
}

// Load this with next/dynamic and ssr: false. Leaflet needs a browser.
export default function HazardMap({ position, onPick, focus }: Props) {
  return (
    <MapContainer
      center={position ? [position.latitude, position.longitude] : NIGERIA}
      zoom={position ? 16 : 6}
      scrollWheelZoom={false}
      className="isolate h-full w-full"
    >
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        maxZoom={19}
      />
      {onPick && <PickOnClick onPick={onPick} />}
      <Follow position={position} focus={focus} />
      {position && (
        <Marker
          position={[position.latitude, position.longitude]}
          icon={pin}
          alt="Hazard location"
          keyboard={false}
          draggable={Boolean(onPick)}
          eventHandlers={{
            dragend: (event) => {
              const { lat, lng } = event.target.getLatLng();
              onPick?.({ latitude: lat, longitude: lng });
            },
          }}
        />
      )}
    </MapContainer>
  );
}
