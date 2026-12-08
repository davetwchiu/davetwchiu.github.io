"use strict";

const APP_CACHE_PREFIX = "hk-mcd-nutrition-2026-12-08-";
const CURRENT_APP_CACHE = "hk-mcd-nutrition-2026-12-08-v4";

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames
      .filter((name) => name.startsWith(APP_CACHE_PREFIX) && name !== CURRENT_APP_CACHE)
      .map((name) => caches.delete(name)));

    const clients = await self.clients.matchAll({ type:"window", includeUncontrolled:true });
    await Promise.all(clients.filter((client) => {
      const url = new URL(client.url);
      return url.origin === self.location.origin && (url.pathname === "/" || url.pathname === "/index.html");
    }).map((client) => client.navigate("/mcdonalds-nutrition/")));

    await self.registration.unregister();
  })());
});
