"use client";

import { useEffect, useMemo, useRef } from "react";
import { divIcon, latLngBounds, type DivIcon, type LeafletKeyboardEvent, type Map as LeafletMap } from "leaflet";
import {
  Circle,
  CircleMarker,
  Marker,
  Polyline,
  useMap,
  useMapEvents,
  ZoomControl,
} from "react-leaflet";
import Supercluster from "supercluster";
import MapFrame from "./MapFrame";
import Traveller, { type Travel } from "./Traveller";
import { pin, type Position } from "@/components/reports/HazardMap";
import { SEVERITY_PIN, STAGE_LABELS, type MapHazard, type MapView } from "@/lib/map";

const NIGERIA: [[number, number], [number, number]] = [
  [4.2, 2.7],
  [13.9, 14.7],
];

type Props = {
  hazards: MapHazard[];
  view: MapView | null;
  selectedId: string | null;
  /** The spot the open panel is about. It is kept clear of the panel. */
  selected: Position | null;
  /** A spot the user tapped that is not a hazard */
  place: Position | null;
  me: (Position & { accuracy?: number }) | null;
  /** Where the user is on a trip that is going on now. Shown as an arrow. */
  travel: Travel | null;
  /** Moves the map with the arrow */
  follow: boolean;
  /** The user moved the map away from the arrow */
  onLeave: () => void;
  /** The last point of the route that was passed */
  passedIndex: number;
  /** Moves the map here once. `onView` then reports the new area. */
  goTo: Position | null;
  /** A trip to draw. A new array moves the map to show all of it. */
  route: [number, number][] | null;
  /** Draws dots, for walking */
  onFoot: boolean;
  /** Both ends of the trip, also while there is no route */
  start: Position | null;
  end: Position | null;
  /** Called after the user drags the start of the trip */
  onStart: (position: Position) => void;
  onView: (view: MapView) => void;
  onSelect: (hazard: MapHazard) => void;
  onPlace: (position: Position) => void;
};

function readView(map: LeafletMap): MapView {
  const bounds = map.getBounds();
  const { lat, lng } = map.getCenter();
  return {
    south: Math.max(-90, bounds.getSouth()),
    west: Math.max(-180, bounds.getWest()),
    north: Math.min(90, bounds.getNorth()),
    east: Math.min(180, bounds.getEast()),
    center: [lat, lng],
    zoom: map.getZoom(),
  };
}

/** Moves the map if the details panel would cover the selected spot. */
function keepClear(map: LeafletMap, { latitude, longitude }: Position) {
  const { x: width, y: height } = map.getSize();
  const { x, y } = map.latLngToContainerPoint([latitude, longitude]);

  if (width < 640) {
    // Phones: the panel covers the lower 62%, the buttons the top 180 pixels
    if (y < 190 || y > height * 0.36) map.panBy([0, y - height * 0.32]);
  } else if (x > width - 440) {
    map.panBy([x - (width - 520), 0]);
  }
}

/** Shows a whole trip in the part of the map that the panel leaves free. */
function showRoute(map: LeafletMap, route: [number, number][]) {
  const { x: width, y: height } = map.getSize();
  const phone = width < 640;
  map.fitBounds(latLngBounds(route), {
    paddingTopLeft: phone ? [30, 105] : [60, 120],
    paddingBottomRight: phone ? [30, height * 0.62 + 15] : [460, 50],
    animate: false,
  });
}

function MapEvents({
  goTo,
  route,
  selected,
  onView,
  onPlace,
}: Pick<Props, "goTo" | "route" | "selected" | "onView" | "onPlace">) {
  const map = useMap();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useMapEvents({
    // A swipe on a trackpad ends many times a second. Wait for the last one.
    moveend: () => {
      clearTimeout(timer.current);
      timer.current = setTimeout(() => onView(readView(map)), 200);
    },
    click: ({ latlng }) =>
      onPlace({ latitude: latlng.lat, longitude: latlng.lng }),
  });

  useEffect(() => {
    if (goTo) map.setView([goTo.latitude, goTo.longitude], 14, { animate: false });
  }, [map, goTo]);

  useEffect(() => {
    if (route) showRoute(map, route);
  }, [map, route]);

  useEffect(() => {
    if (selected) keepClear(map, selected);
  }, [map, selected]);

  // Last, so that it reports the position after the moves above
  useEffect(() => {
    onView(readView(map));
    return () => clearTimeout(timer.current);
  }, [map, onView]);

  return null;
}

const startIcon = divIcon({
  className: "",
  iconSize: [26, 26],
  html: `<span style="display:block;width:100%;height:100%;border-radius:50%;background:#fff;border:7px solid #1d5fd0;box-shadow:0 0 0 2px #fff, 0 2px 8px rgb(11 42 29 / 45%)"></span>`,
});

// Filled means verified, a coloured ring means not verified yet
function hazardIcon({ severity, stage }: MapHazard, selected: boolean): DivIcon {
  const { color, size } = SEVERITY_PIN[severity];
  const background = stage === "Reported" ? "#fff" : color;
  const opacity = stage === "Resolved" ? 0.55 : 1;
  const halo = selected ? "0 0 0 4px #b7f56a, " : "";
  return divIcon({
    className: "",
    iconSize: [size, size],
    html: `<span style="display:block;width:100%;height:100%;border-radius:50%;background:${background};border:${Math.round(size / 4)}px solid ${color};opacity:${opacity};box-shadow:${halo}0 0 0 ${selected ? 6 : 2}px ${selected ? "#0b2a1d" : "#fff"}, 0 2px 6px rgb(11 42 29 / 45%)"></span>`,
  });
}

function groupIcon(count: number): DivIcon {
  const size = count < 10 ? 38 : count < 100 ? 44 : 52;
  return divIcon({
    className: "",
    iconSize: [size, size],
    html: `<span style="display:grid;place-items:center;width:100%;height:100%;border-radius:50%;background:#174c35;border:3px solid #fff;color:#fff;font:700 14px var(--font-jakarta),sans-serif;box-shadow:0 2px 8px rgb(11 42 29 / 40%)">${count}</span>`,
  });
}

/** Leaflet pins can be focused, but do not react to Enter by themselves. */
const onPress = (action: () => void) => ({
  click: action,
  keydown: ({ originalEvent }: LeafletKeyboardEvent) => {
    if (originalEvent.key === "Enter") action();
  },
});

function Pins({
  hazards,
  view,
  selectedId,
  onSelect,
}: Pick<Props, "hazards" | "selectedId" | "onSelect"> & { view: MapView }) {
  const map = useMap();

  const groups = useMemo(
    () =>
      new Supercluster<MapHazard>({ radius: 50, maxZoom: 16 }).load(
        hazards.map((hazard) => ({
          type: "Feature",
          properties: hazard,
          geometry: {
            type: "Point",
            coordinates: [hazard.longitude, hazard.latitude],
          },
        }))
      ),
    [hazards]
  );

  return groups
    .getClusters([view.west, view.south, view.east, view.north], view.zoom)
    .map(({ geometry, properties }) => {
      const [longitude, latitude] = geometry.coordinates;

      if ("cluster" in properties) {
        const { cluster_id, point_count } = properties;
        return (
          <Marker
            key={`group-${cluster_id}`}
            position={[latitude, longitude]}
            icon={groupIcon(point_count)}
            title={`${point_count} hazards. Zoom in`}
            eventHandlers={onPress(() =>
              map.setView(
                [latitude, longitude],
                Math.min(18, groups.getClusterExpansionZoom(cluster_id))
              )
            )}
          />
        );
      }

      const selected = properties.id === selectedId;
      return (
        <Marker
          key={properties.id}
          position={[latitude, longitude]}
          icon={hazardIcon(properties, selected)}
          zIndexOffset={selected ? 1000 : 0}
          title={`${properties.category}, ${properties.severity} severity. ${STAGE_LABELS[properties.stage]}`}
          eventHandlers={onPress(() => onSelect(properties))}
        />
      );
    });
}

// Load this with next/dynamic and ssr: false. Leaflet needs a browser.
export default function LiveMap({
  hazards,
  view,
  selectedId,
  selected,
  place,
  me,
  travel,
  follow,
  onLeave,
  passedIndex,
  goTo,
  route,
  onFoot,
  start,
  end,
  onStart,
  onView,
  onSelect,
  onPlace,
}: Props) {
  return (
    <MapFrame
      // Coming back to this page opens the map where it was left
      center={view?.center}
      zoom={view?.zoom}
      bounds={NIGERIA}
      minZoom={3}
      zoomControl={false}
    >
      <ZoomControl position="bottomright" />
      <MapEvents
        goTo={goTo}
        // On the way, the map follows the arrow instead of showing the whole trip
        route={travel ? null : route}
        selected={selected}
        onView={onView}
        onPlace={onPlace}
      />

      {route && (
        <>
          <Polyline
            positions={route}
            interactive={false}
            pathOptions={{ color: "#fff", weight: 9, opacity: 0.95 }}
          />
          <Polyline
            key={onFoot ? "dots" : "line"}
            positions={route}
            interactive={false}
            pathOptions={{
              color: "#1d5fd0",
              weight: 5,
              dashArray: onFoot ? "1 9" : undefined,
            }}
          />
          {travel && passedIndex > 0 && (
            <Polyline
              positions={route.slice(0, passedIndex + 1)}
              interactive={false}
              pathOptions={{ color: "#9fb0a5", weight: 6 }}
            />
          )}
        </>
      )}
      {view && (
        <Pins hazards={hazards} view={view} selectedId={selectedId} onSelect={onSelect} />
      )}
      {start && !travel && (
        <Marker
          position={[start.latitude, start.longitude]}
          icon={startIcon}
          draggable
          keyboard={false}
          zIndexOffset={2000}
          title="Start. Drag it to change where you start"
          eventHandlers={{
            dragend: (event) => {
              const { lat, lng } = event.target.getLatLng();
              onStart({ latitude: lat, longitude: lng });
            },
          }}
        />
      )}
      {end && (
        <Marker
          position={[end.latitude, end.longitude]}
          icon={pin}
          interactive={false}
          keyboard={false}
        />
      )}
      {travel && <Traveller travel={travel} follow={follow} onLeave={onLeave} />}
      {!travel && me?.accuracy && (
        <Circle
          center={[me.latitude, me.longitude]}
          radius={me.accuracy}
          interactive={false}
          pathOptions={{ color: "#1d5fd0", weight: 1, fillOpacity: 0.1 }}
        />
      )}
      {!travel && me && (
        <CircleMarker
          center={[me.latitude, me.longitude]}
          radius={8}
          interactive={false}
          pathOptions={{ color: "#fff", weight: 3, fillColor: "#2563c9", fillOpacity: 1 }}
        />
      )}
      {place && (
        <Marker
          position={[place.latitude, place.longitude]}
          icon={pin}
          interactive={false}
          keyboard={false}
        />
      )}
    </MapFrame>
  );
}
