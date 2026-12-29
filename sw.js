// Keeps a copy of the whole game on the device, so it opens instantly and works offline.
// The build fills in the two constants. A new build gets a new version, is downloaded in
// the background, and takes over at the menu the next time the game is opened, never in mid-level.
const VERSION = '6bc4f8212e4d';
const FILES = ["apple-touch-icon.png","assets/index-C66kqi0r.js","assets/index-T3I53FOu.css","icon-192.png","icon-512.png","./","manifest.webmanifest"];
const PREFIX = 'lightdark-';
const CACHE = PREFIX + VERSION;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((all) =>
      Promise.all(all.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))),
    ),
  );
});

self.addEventListener('message', (e) => {
  if (e.data === 'take over') self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  const wanted = request.mode === 'navigate' ? './' : request;
  // Some hosts send 'Vary: Origin', which would stop the stored files from matching.
  e.respondWith(caches.open(CACHE).then((c) => c.match(wanted, { ignoreVary: true })).then((hit) => hit ?? fetch(request)));
});
