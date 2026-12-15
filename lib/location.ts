export type FoundLocation =
  | {
      ok: true;
      position: { latitude: number; longitude: number };
      /** How far off the position may be, in metres */
      accuracy: number;
    }
  | { ok: false; message: string };

/** Asks the browser where the user is. The browser asks for permission first. */
export function findMe(): Promise<FoundLocation> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve({ ok: false, message: "This browser can't share your location." });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        resolve({
          ok: true,
          position: { latitude: coords.latitude, longitude: coords.longitude },
          accuracy: coords.accuracy,
        }),
      (error) =>
        resolve({
          ok: false,
          message:
            error.code === error.PERMISSION_DENIED
              ? "Location access is off."
              : "We couldn't find your location.",
        }),
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 30_000 }
    );
  });
}
