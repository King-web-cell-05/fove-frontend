export type FoundLocation =
  | {
      ok: true;
      position: { latitude: number; longitude: number };
      /** How far off the position may be, in metres */
      accuracy: number;
    }
  | { ok: false; message: string };

/** Good enough to stop looking, in metres */
const PRECISE = 40;
/** Worse than this is only a guess at the area, so it is never used */
const TOO_ROUGH = 1000;
/** How long to wait for something better after the first answer */
const EXTRA_TIME = 6000;

export const formatAccuracy = (metres: number) =>
  metres < 1000
    ? `${Math.max(10, Math.round(metres / 10) * 10)} m`
    : `${Math.round(metres / 1000)} km`;

/**
 * Asks the browser where the user is. The browser asks for permission first.
 * The first answer is often a guess from the internet connection and can be
 * many kilometres off, so this waits for a better one and refuses a bad one.
 */
export function findMe(): Promise<FoundLocation> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve({ ok: false, message: "This browser can't share your location." });
      return;
    }

    let best: GeolocationCoordinates | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let done = false;

    function finish(message: string) {
      if (done) return;
      done = true;
      clearTimeout(timer);
      navigator.geolocation.clearWatch(watch);

      if (!best) {
        resolve({ ok: false, message });
      } else if (best.accuracy > TOO_ROUGH) {
        resolve({
          ok: false,
          message: `Your device could only guess your area, to within about ${formatAccuracy(best.accuracy)}, so we didn't use it. This is common on computers. A phone with GPS works better.`,
        });
      } else {
        resolve({
          ok: true,
          position: { latitude: best.latitude, longitude: best.longitude },
          accuracy: best.accuracy,
        });
      }
    }

    const watch = navigator.geolocation.watchPosition(
      ({ coords }) => {
        if (!best || coords.accuracy < best.accuracy) best = coords;
        if (best.accuracy <= PRECISE) finish("");
        else timer ??= setTimeout(() => finish(""), EXTRA_TIME);
      },
      (error) =>
        finish(
          error.code === error.PERMISSION_DENIED
            ? "Location access is off."
            : "We couldn't find your location."
        ),
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 0 }
    );
  });
}
