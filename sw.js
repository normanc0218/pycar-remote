// 只缓存页面本身，让 App 打开更快、离线也能显示界面。改了文件就把 V 加 1。
var V = 'pycar-v11', FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(FILES) })); self.skipWaiting() });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V }).map(function (k) { return caches.delete(k) })) }));
  self.clients.claim();
});
// 先走网络（拿到最新版），没网再用缓存
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) {
    var copy = r.clone(); caches.open(V).then(function (c) { c.put(e.request, copy) }); return r;
  }).catch(function () { return caches.match(e.request) }));
});
