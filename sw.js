'use strict';

// Bump only when changing the worker or cached static assets; HTML is network-first.
const PREFIX = 'card-rabbit-hole-pwa-';
const CACHE = PREFIX + 'v2';
const root = new URL(self.registration.scope);
const index = new URL('index.html', root).href;
const curriculum = new URL('curriculum.json', root).href;
const assets = ['manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'].map(p => new URL(p, root).href);
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll([index, curriculum, ...assets].map(url => new Request(url, {cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await Promise.all((await caches.keys()).filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
async function networkFirst(request, key) {
  try {
    const response = await fetch(request, {cache:'no-store'});
    if (!response.ok) throw new Error('Navigation returned ' + response.status);
    try { await (await caches.open(CACHE)).put(key, response.clone()); }
    catch (error) { console.warn('Could not save offline guide:', error); }
    return response;
  } catch {
    return (await (await caches.open(CACHE)).match(key)) ||
      new Response('The guide is not cached yet. Reconnect and reopen it.', {status:503, headers:{'Content-Type':'text/plain; charset=utf-8'}});
  }
}
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== root.origin) return;
  if (request.mode === 'navigate' && (url.pathname === root.pathname || url.pathname === new URL(index).pathname)) {
    event.respondWith(networkFirst(request, index));
  } else if (url.href === curriculum) {
    event.respondWith(networkFirst(request, curriculum));
  } else if (assets.includes(url.href)) {
    event.respondWith((async () => (await (await caches.open(CACHE)).match(request)) || fetch(request))());
  }
  // Do not intercept other requests, including update checks and YouTube.
});
