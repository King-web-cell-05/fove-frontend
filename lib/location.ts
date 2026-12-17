import { isAppleMobile } from "./install";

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
/** Extra wait while there is only a guess. GPS can need this long to start. */
const GPS_START_TIME = 12_000;
/** Phones often fail once or twice and then do find it */
const MAX_RETRIES = 3;
const RETRY_PAUSE = 1500;
/** Some phones never answer at all */
const LONGEST = 60_000;

export const formatAccuracy = (metres: number) =>
  metres < 1000
    ? `${Math.max(10, Math.round(metres / 10) * 10)} m`
    : `${Math.round(metres / 1000)} km`;

export const locationOffMessage = () =>
  isAppleMobile()
    ? "Location access is off. Turn it on in Settings, Privacy & Security, Location Services, Safari Websites."
    : "Location access is off. Allow it for FOVE in your browser settings.";

const roughMessage = (accuracy: number) =>
  `Your device could only guess your area, to within about ${formatAccuracy(accuracy)}, so we didn't use it. ${
    isAppleMobile()
      ? "Check that Precise Location is on in Settings, Privacy & Security, Location Services, Safari Websites."
      : "This is common on computers. A phone with GPS works better."
  }`;

let searching: Promise<FoundLocation> | null = null;

/**
 * Asks the browser where the user is. The browser asks for permission first.
 * Callers at the same time share one search, because phones refuse too many.
 */
export function findMe(): Promise<FoundLocation> {
  searching ??= look().finally(() => {
    searching = null;
  });
  return searching;
}

/**
 * The first answer is often a guess from the internet connection and can be
 * many kilometres off, so this waits for a better one and refuses a bad one.
 */
function look(): Promise<FoundLocation> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve({ ok: false, message: "This browser can't share your location." });
      return;
    }

    let best: GeolocationCoordinates | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let retries = 0;
    let retrying = false;
    let done = false;

    function finish(message = "We couldn't find your location.") {
      if (done) return;
      done = true;
      clearTimeout(timer);
      clearTimeout(retryTimer);
      clearTimeout(limit);
      navigator.geolocation.clearWatch(watch);

      if (!best) {
        resolve({ ok: false, message });
      } else if (best.accuracy > TOO_ROUGH) {
        resolve({ ok: false, message: roughMessage(best.accuracy) });
      } else {
        resolve({
          ok: true,
          position: { latitude: best.latitude, longitude: best.longitude },
          accuracy: best.accuracy,
        });
      }
    }

    function take({ coords }: GeolocationPosition) {
      if (done) return;
      if (!best || coords.accuracy < best.accuracy) best = coords;
      if (best.accuracy <= PRECISE) {
        finish();
        return;
      }
      timer ??= setTimeout(() => {
        if (best && best.accuracy > TOO_ROUGH) timer = setTimeout(finish, GPS_START_TIME);
        else finish();
      }, EXTRA_TIME);
    }

    function fail(error: GeolocationPositionError) {
      if (done) return;
      if (error.code === error.PERMISSION_DENIED) {
        finish(locationOffMessage());
        return;
      }
      // With an answer in hand, the timer above decides when to stop
      if (best || retrying) return;
      if (retries === MAX_RETRIES) {
        finish("We couldn't find your location. Try again near a window or outside.");
        return;
      }

      // The watch below keeps looking for GPS. Meanwhile ask the easier way too,
      // which uses Wi-Fi and phone masts and also works indoors.
      retries += 1;
      retrying = true;
      retryTimer = setTimeout(() => {
        navigator.geolocation.getCurrentPosition(
          take,
          (again) => {
            retrying = false;
            fail(again);
          },
          { enableHighAccuracy: false, timeout: 10_000, maximumAge: 30_000 }
        );
      }, RETRY_PAUSE);
    }

    const limit = setTimeout(finish, LONGEST);
    const watch = navigator.geolocation.watchPosition(take, fail, {
      enableHighAccuracy: true,
      timeout: 15_000,
      maximumAge: 0,
    });
  });
}
