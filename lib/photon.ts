import type { Place } from "./places";

type Answer = {
  features: {
    properties: {
      name?: string;
      street?: string;
      district?: string;
      city?: string;
      state?: string;
      countrycode?: string;
    };
    /** Longitude first, then latitude */
    geometry: { coordinates: [number, number] };
  }[];
};

/**
 * Asks the place service from this device. Only for when our server cannot, because
 * the service then sees the user's internet address. Null when it does not answer.
 * Keep the result the same as PlaceSearchService in the API.
 */
export async function searchFromHere(text: string): Promise<Place[] | null> {
  try {
    const res = await fetch(
      `https://photon.komoot.io/api/?q=${encodeURIComponent(text)}&limit=15&lang=en&bbox=2.5,4,15,14`,
      { signal: AbortSignal.timeout(8000), credentials: "omit", referrerPolicy: "no-referrer" }
    );
    if (!res.ok) return null;

    const { features } = (await res.json()) as Answer;
    const places = new Map<string, Place>();
    for (const { properties, geometry } of features) {
      const { name, street, district, city, state, countrycode } = properties;
      if (countrycode !== "NG" || !name) continue;
      const parts = [street, district, city, state].filter((part) => part && part !== name);
      const detail = [...new Set(parts)].join(", ");
      // A long road is stored in many pieces with the same name
      const key = `${name}|${detail}`;
      if (places.has(key)) continue;
      const [longitude, latitude] = geometry.coordinates;
      places.set(key, { name, detail, latitude, longitude });
    }
    return [...places.values()].slice(0, 6);
  } catch {
    return null;
  }
}
