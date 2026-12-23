/* Offline support for Inbound Readiness Scorer: the app shell is cached on install, pages load network-first, assets stale-while-revalidate. */
const CACHE = 'inbound-scorer-v2';
const SHELL = ["./", "index.html", "manifest.webmanifest", "pwa-register.js", "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png", "js/core/data.js", "js/core/state.js", "js/core/toast.js", "js/core/session.js", "js/core/boot.js", "js/score/scoring.js", "js/score/priority-actions.js", "js/copilot/context.js", "js/copilot/calendar.js", "js/copilot/posts.js", "js/copilot/cards.js", "js/copilot/render.js", "js/copilot/handlers.js", "js/screens/chrome.js", "js/screens/navigation.js", "js/screens/pillar-parts.js", "js/screens/pillar-card.js", "js/screens/interactions.js", "js/screens/calculate.js", "js/screens/dashboard.js", "js/screens/action-lookup.js", "js/screens/action-card.js", "js/screens/roadmap-card.js", "js/screens/reeval-modal.js", "js/screens/history.js", "js/screens/history-chart.js", "js/report/plan-pdf.js", "js/report/report-doc.js", "js/report/report.js", "data/actions.json", "data/benchmarks.json", "data/calendar.json", "data/copilot.json", "data/grades.json", "data/palettes.json", "data/pillars.json", "data/roles.json", "data/styles.json"];
const STATIC_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net', 'cdnjs.cloudflare.com', 'cdn.tailwindcss.com', 'unpkg.com'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

/** Fresh page when online; the cached page, or the cached app shell, when offline. */
async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  } catch {
    return (await cache.match(request)) || (await cache.match('./index.html')) || Response.error();
  }
}

/** Cached copy at once, refreshed in the background for next time. */
async function staleWhileRevalidate(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  const fresh = fetch(request)
    .then(async (response) => {
      if (response.ok || response.type === 'opaque') await cache.put(request, response.clone());
      return response;
    })
    .catch(() => cached || Response.error());
  return cached || fresh;
}

/** Only same-origin files and well-known static CDNs are cached; API calls always go to the network. */
function strategyFor(request, origin) {
  if (request.method !== 'GET') return null;
  if (request.mode === 'navigate') return networkFirst;
  const url = new URL(request.url);
  return url.origin === origin || STATIC_HOSTS.includes(url.hostname) ? staleWhileRevalidate : null;
}

self.addEventListener('fetch', (event) => {
  const strategy = strategyFor(event.request, self.location.origin);
  if (strategy) event.respondWith(strategy(event.request));
});
