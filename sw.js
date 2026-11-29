// キャッシュ名は index.html の APP_VERSION（登録時の ?v=）から決まる
const APP_VERSION = new URL(self.location.href).searchParams.get('v') || 'dev';
const CACHE_NAME = `umagame-${APP_VERSION}`;
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './manifest.json',
  './version.json',
  './version-history.js',
  './assets/icon.jpeg',
  './assets/stable.png',
  './assets/horse.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// 古いキャッシュを削除
// 同じドメイン（arata-a3.github.io）のほかのアプリや PPP と保存場所を共有しているので、自分の名前で始まる古い保存だけを消す
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('umagame-') && k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// ネットワーク優先：オンラインなら常に最新を取得し、オフライン時だけキャッシュを使う
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.ok && new URL(event.request.url).origin === self.location.origin) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
