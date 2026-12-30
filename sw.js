// 同じ github.io 上の別アプリと混ざらないよう、公開パスをキャッシュ名に含める
const PREFIX = 'pwa:' + new URL(self.registration.scope).pathname + ':';
const CACHE = PREFIX + 'v2';
const CORE = ['./', 'manifest.webmanifest', 'pwa.js', 'icon-192.png', 'icon-512.png',
  'icon-maskable-512.png', 'apple-touch-icon.png'];
const ASSETS = ['script', 'style', 'font', 'image'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// 読み込み済みの素材(CDNを含む)を保存する
async function store(url) {
  const cache = await caches.open(CACHE);
  if (await cache.match(url)) return;
  let res;
  try { res = await fetch(url, { mode: 'cors', credentials: 'omit' }); }
  catch { res = await fetch(url, { mode: 'no-cors' }); }
  if (res.ok || res.type === 'opaque') await cache.put(url, res);
}
self.addEventListener('message', e => {
  if (e.data?.type === 'cache-urls')
    e.waitUntil(Promise.allSettled(e.data.urls.filter(u => u.startsWith('http')).map(store)));
});

async function update(req, key) {
  const res = await fetch(req, { cache: 'no-cache' });
  if (res.ok || res.type === 'opaque') await (await caches.open(CACHE)).put(key, res.clone());
  return res;
}

// ページ: 最新を優先し、圏外や3秒以上かかるときは保存済みを表示
async function page(req, fresh) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(req, { ignoreSearch: true }) || await cache.match('./');
  if (!saved) return fresh;
  const timeout = new Promise(r => setTimeout(r, 3000, saved));
  return Promise.race([fresh.catch(() => saved), timeout]);
}

// 素材: 保存済みをすぐ返し、裏で更新
async function asset(req, fresh) {
  const saved = await (await caches.open(CACHE)).match(req);
  return saved && !(saved.type === 'opaque' && req.mode === 'cors') ? saved : fresh;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  const local = url.href.startsWith(self.registration.scope);
  const nav = req.mode === 'navigate';
  // 外部APIなどの通信には手を加えない
  if (nav ? !local : !(local || ASSETS.includes(req.destination))) return;
  const fresh = nav ? update(req.url, url.origin + url.pathname) : update(req, req);
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(nav ? page(req, fresh) : asset(req, fresh));
});
