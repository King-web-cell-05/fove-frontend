// Shows a friendly page when FOVE can't load. Nothing else is stored: hazards and
// weather must never be old, and reports are private.
const CACHE = "fove-offline-2";
const OFFLINE_PAGE = "/offline.html";
/** A page that has not started to arrive by then will not come. Never leave a white screen. */
const LONGEST_WAIT = 12_000;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.add(new Request(OFFLINE_PAGE, { cache: "reload" })))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(names.filter((name) => name !== CACHE).map((name) => caches.delete(name)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate") return;
  event.respondWith(pageOrOffline(event.request));
});

async function pageOrOffline(request) {
  let timer;
  const tooSlow = new Promise((resolve) => {
    timer = setTimeout(resolve, LONGEST_WAIT, null);
  });
  try {
    const page = await Promise.race([fetch(request), tooSlow]);
    if (page) return page;
  } catch {
    // No internet
  } finally {
    clearTimeout(timer);
  }
  return (await caches.match(OFFLINE_PAGE)) ?? Response.error();
}
