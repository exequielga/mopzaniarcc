const base = self.registration.scope;
const name = 'mopzania-media-v1:' + base;
const sessions = new Map();
const pending = new Map();
const keyFor = (path,hash) => base + "__media__/" + hash + "/" + path;
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

async function readIndex() {
  const response = await fetch(base + 'media-index.json', {cache:'no-cache'});
  if (!response.ok) throw Error('Media index unavailable');
  const index = await response.json();
  if (!index || typeof index !== 'object' || Array.isArray(index) ||
      !Object.values(index).every(hash => /^[a-f0-9]{64}$/.test(hash))) throw Error('Invalid index');
  return index;
}

async function prune(index) {
  const cache = await caches.open(name);
  const keep = new Set(Object.entries(index).map(([path,hash])=>keyFor(path,hash)));
  for (const request of await cache.keys())
    if (!keep.has(request.url)) await cache.delete(request);
}

async function media(request, id, path, defer) {
  if (!sessions.has(id)) {
    if (sessions.size >= 8) sessions.delete(sessions.keys().next().value);
    const index = readIndex();
    sessions.set(id,index);
    defer(index.then(prune).catch(()=>{}));
  }
  let cache, key, hash;
  try {
    hash = (await sessions.get(id))[path];
    if (!hash) return fetch(request);
    key = keyFor(path,hash);
    cache = await caches.open(name);
    const hit = await cache.match(key);
    if (hit) return hit;
  } catch { return fetch(request); }

  // Reuse concurrent full responses until the write finishes. Do not delay
  // delivery for hashing or quota checks. Never store an error or partial body.
  const existing = pending.get(key);
  if (existing) return (await existing).clone();
  const loading = fetch(request,{cache:'no-cache'});
  pending.set(key,loading);
  const save = loading.then(async response => {
    if (response.status !== 200 || response.redirected ||
        /no-store|private/i.test(response.headers.get('cache-control') || '')) return;
    const copy = response.clone();
    const digest = await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer());
    const actual = Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
    if (actual === hash) await cache.put(key,copy);
  }).catch(()=>{}).finally(()=>pending.delete(key));
  defer(save);
  return (await loading).clone();
}

self.addEventListener('fetch', event => {
  const r = event.request;
  if (!event.clientId || r.method !== 'GET' || !r.url.startsWith(base) ||
      r.headers.has('range') || r.headers.has('authorization') ||
      r.cache === 'no-store' || r.mode === 'navigate' ||
      !/\.(webp|png|jpe?g|avif|gif|svg|ogg|wav|mp3|m4a|aac|opus|webm|mp4)$/i.test(r.url)) return;
  const tasks = [];
  const result = media(r,event.clientId,r.url.slice(base.length),task=>tasks.push(task));
  event.respondWith(result);
  event.waitUntil(result.catch(()=>{}).then(()=>Promise.all(tasks)));
});
