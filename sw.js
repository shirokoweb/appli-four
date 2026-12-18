// Service Worker pour "Four Electrolux EOD6P46X" (offline-first).
// Incrementez CACHE a chaque mise a jour des fichiers statiques.
const CACHE = "appli-four-v8";
const SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./icons.js",
  "./data.js",
  "./app.js",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png",
  "./qr-code.svg"
];
const PDF_URL = "./701130118_UserManual_240719TF4Y.pdf";

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL);
    // Le PDF est mis en cache au mieux pour ne pas bloquer l'installation hors-ligne.
    try {
      await cache.add(PDF_URL);
    } catch (_) {
      // Ignore si indisponible au premier install.
    }
    self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if ((url.protocol !== "http:" && url.protocol !== "https:") || url.origin !== self.location.origin) {
    return;
  }

  if (req.mode === "navigate") {
    event.respondWith((async () => {
      try {
        return await fetch(req);
      } catch (_) {
        const cache = await caches.open(CACHE);
        return (await cache.match("./index.html")) || (await cache.match("./"));
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(req);
      if (res && res.status === 200) {
        try {
          await cache.put(req, res.clone());
        } catch (_) {}
      }
      return res;
    } catch (_) {
      const cached = await cache.match(req);
      return cached || Response.error();
    }
  })());
});
