// AgriAI Pro — Service Worker v8 (Raspberry Pi 4 Architecture & SQLite Database Upgrade)
// SAFETY: Never caches /api/* routes, WebSocket connections, sensor data, AI replies, or credentials.
// Network-first navigation ensures users always see the latest production updates when online.

const CACHE_NAME = 'agriAI-static-v9.9';

const SHELL_URLS = [
  '/',
  '/index.html',
  '/css/style.css',
  '/css/responsive.css',
  '/css/theme-engine.css',
  '/css/components.css',
  '/css/dashboard.css',
  '/css/3d-farm.css',
  '/css/analytics.css',
  '/css/customization.css',
  '/css/farms.css',
  '/css/design-system.css',
  '/js/app.js',
  '/js/icons.js',
  '/js/api.js',
  '/js/navigation.js',
  '/js/sensors.js',
  '/js/simulation.js',
  '/js/agri-bot.js',
  '/js/alerts.js',
  '/js/farm-manager.js',
  '/js/farm-3d.js',
  '/js/crop-database.js',
  '/js/analytics.js',
  '/js/weather.js',
  '/js/predictions.js',
  '/js/irrigation.js',
  '/js/storage.js',
  '/js/theme-gallery.js',
  '/js/dashboard.js',
  '/js/dashboard-customization.js',
  '/js/data-integrity.js',
  '/js/disease-detection.js',
  '/js/esp32.js',
  '/js/growth-tracker.js',
  '/js/voice-assistant.js',
  '/js/village-command.js',
  '/js/animal-safety.js',
  '/js/solar-energy.js',
  '/js/village-security.js',
  '/js/hydroponics.js',
  '/js/agri-mat.js',
  '/js/explainable-ai.js',
  '/js/resource-intelligence.js',
  '/js/predictive-maintenance.js',
  '/js/circular-economy.js',
  '/js/sustainability-score.js',
  '/js/agri-soil.js',
  '/js/village-simulator.js',
  '/js/village-core.js',
  '/js/pi-hub.js',
  '/js/historical-db.js',
  '/js/design-system.js',
  '/js/auth.js',
  '/js/landing.js',
  '/js/widgets.js',
  '/js/reports.js',
  '/js/all-features.js',
  '/js/settings.js',
  '/assets/backgrounds/emerald-fields.svg',
  '/assets/backgrounds/earth-terraces.svg',
  '/assets/backgrounds/greenhouse-canopy.svg',
  '/assets/backgrounds/midnight-farm.svg',
  '/assets/backgrounds/scientific-grid.svg',
  '/assets/backgrounds/village-landscape.svg',
  '/assets/images/himraksha-terraces.jpg',
  '/assets/images/greenhouse-canopy.jpg',
  '/assets/images/precision-irrigation.jpg',
  '/assets/images/solar-microgrid-farm.jpg',
  '/assets/images/rural-smart-village.jpg',
  '/assets/images/fertile-soil-crops.jpg',
  '/js/pwa.js',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/apple-touch-icon.png'
];

// ── Install ──────────────────────────────────────────────────────────────────
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        // Filter out any CDN or external URLs — only same-origin
        const safeUrls = SHELL_URLS.filter(u =>
          !u.startsWith('http') && !u.includes('cdn.tailwindcss')
        );
        return cache.addAll(safeUrls);
      })
      .then(() => self.skipWaiting())
      .catch(err => console.warn('[SW] Cache pre-load partial failure (non-fatal):', err))
  );
});

// ── Activate ─────────────────────────────────────────────────────────────────
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(k => k !== CACHE_NAME)
          .map(k => {
            console.log('[SW] Deleting old cache:', k);
            return caches.delete(k);
          })
      ))
      .then(() => self.clients.claim())
  );

  // Notify all open clients that SW activated (for offline banner refresh)
  self.clients.matchAll({ includeUncontrolled: true }).then(clients =>
    clients.forEach(c => c.postMessage({ type: 'SW_ACTIVATED' }))
  );
});

// ── Fetch ─────────────────────────────────────────────────────────────────────
self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);

  // 1. NEVER intercept API routes — always hit the network
  if (url.pathname.startsWith('/api/')) return;

  // 2. NEVER intercept WebSocket upgrade requests
  if (req.url.startsWith('ws://') || req.url.startsWith('wss://')) return;

  // 3. NEVER intercept cross-origin requests (Tailwind CDN, Google Fonts, etc.)
  if (url.origin !== self.location.origin) return;

  // 4. NEVER cache POST/PUT/DELETE/PATCH — only GET
  if (req.method !== 'GET') return;

  // 5. Navigation requests: Network-First with fallback to cached SPA shell
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(response => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put('/index.html', clone));
          }
          return response;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  // 6. JS/CSS code assets: network-first with cache fallback so updates arrive immediately
  const isCodeAsset = url.pathname.endsWith('.js') || url.pathname.endsWith('.css');
  if (isCodeAsset) {
    event.respondWith(
      fetch(req)
        .then(response => {
          if (response && response.status === 200 && response.type === 'basic') {
            const toCache = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(req, toCache));
          }
          return response;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // 7. Static media/icons: cache-first with network fallback and runtime caching
  event.respondWith(
    caches.match(req).then(cached => {
      if (cached) return cached;

      return fetch(req).then(response => {
        // Only cache successful same-origin responses
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }
        // Runtime-cache the asset for future offline use
        const toCache = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(req, toCache));
        return response;
      }).catch(() => {
        // Offline fallback for missing assets
        if (req.destination === 'image') {
          // Transparent 1×1 pixel fallback for images
          return new Response(
            '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"></svg>',
            { headers: { 'Content-Type': 'image/svg+xml' } }
          );
        }
        return new Response('/* offline */', {
          status: 503,
          headers: { 'Content-Type': 'text/plain' }
        });
      });
    })
  );
});
