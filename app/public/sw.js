// Alfred Nolte PWA Service Worker
// Ermöglicht Offline-Funktionalität und PWA-Installation

const CACHE_NAME = 'alfred-nolte-pwa-v1.0.0';
const STATIC_CACHE_NAME = 'alfred-nolte-static-v1.0.0';

// App Shell - kritische Dateien für Offline-Funktionalität
const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.json'
];

// Service Worker Installation
self.addEventListener('install', (event) => {
  console.log('[SW] Service Worker installiert');
  
  event.waitUntil(
    caches.open(STATIC_CACHE_NAME)
      .then((cache) => {
        console.log('[SW] Cache geöffnet:', STATIC_CACHE_NAME);
        // App Shell vorab cachen
        return cache.addAll(APP_SHELL.map(url => new Request(url, {
          mode: 'cors',
          credentials: 'omit'
        })));
      })
      .catch((error) => {
        console.warn('[SW] Cache-Fehler beim Installieren:', error);
        // Graceful degradation - SW installiert trotzdem
        return Promise.resolve();
      })
  );
  
  // Sofort aktiv werden (nicht auf Tab-Close warten)
  self.skipWaiting();
});

// Service Worker Aktivierung
self.addEventListener('activate', (event) => {
  console.log('[SW] Service Worker aktiviert');
  
  event.waitUntil(
    // Alte Caches löschen
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME && cacheName !== STATIC_CACHE_NAME) {
            console.log('[SW] Lösche alten Cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      // Sofort alle Tabs kontrollieren
      return self.clients.claim();
    })
  );
});

// Fetch-Events abfangen für Offline-Funktionalität
self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  
  // Nur GET-Requests cachen
  if (request.method !== 'GET') {
    return;
  }
  
  // Verschiedene Caching-Strategien je nach Request-Typ
  if (url.pathname === '/' || url.pathname.includes('.html')) {
    // HTML: Network First (für aktuelle Inhalte), Cache als Fallback
    event.respondWith(networkFirstStrategy(request));
  } else if (url.pathname.includes('.js') || url.pathname.includes('.css') || url.pathname.includes('.png') || url.pathname.includes('.svg')) {
    // Statische Assets: Cache First (für Performance)
    event.respondWith(cacheFirstStrategy(request));
  } else {
    // Alles andere: Network only
    return;
  }
});

// Network First Strategy - für HTML und kritische Inhalte
async function networkFirstStrategy(request) {
  try {
    // Versuche zuerst Network
    const response = await fetch(request);
    
    // Bei erfolgreichem Network-Response: Cache updaten
    if (response.status === 200) {
      const cache = await caches.open(STATIC_CACHE_NAME);
      cache.put(request, response.clone());
    }
    
    return response;
  } catch (error) {
    console.log('[SW] Network failed, verwende Cache:', request.url);
    
    // Fallback: Cache
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Letzter Fallback: Offline-Seite oder Index
    if (request.destination === 'document') {
      const indexResponse = await caches.match('/');
      if (indexResponse) {
        return indexResponse;
      }
    }
    
    throw error;
  }
}

// Cache First Strategy - für statische Assets
async function cacheFirstStrategy(request) {
  // Versuche zuerst Cache
  const cachedResponse = await caches.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }
  
  try {
    // Fallback: Network und dann cachen
    const response = await fetch(request);
    if (response.status === 200) {
      const cache = await caches.open(STATIC_CACHE_NAME);
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    console.log('[SW] Asset nicht verfügbar:', request.url);
    throw error;
  }
}

console.log('[SW] Alfred Nolte Service Worker geladen');
