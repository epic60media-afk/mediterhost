/** Asks the service worker to forget pages cached for the previous user. */
export function clearUserCache() {
  try {
    navigator.serviceWorker?.controller?.postMessage("clear-user-cache");
    caches?.keys?.().then((keys) => keys.filter((k) => k.startsWith("rdc-pages")).forEach((k) => caches.delete(k)));
  } catch {
    /* no service worker / cache API */
  }
}
