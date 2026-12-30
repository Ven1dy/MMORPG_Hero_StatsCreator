/**
 * Service worker закрытой копии: отдает странице расшифрованные файлы.
 * Ключ и расшифрованный сайт не покидают браузер.
 */
importScripts('key-store.js');

const BASE = new URL('./', self.location).href;
const CACHE = 'site-encrypted';
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', webp: 'image/webp' };
let site = null;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

/* Зашифрованный файл: свежий из сети, а без сети последний сохраненный */
async function encrypted(name, fresh) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(BASE + name);
  if (saved && !fresh) return saved.arrayBuffer();
  try {
    const answer = await fetch(BASE + name, { cache: 'no-cache' });
    if (!answer.ok) throw new Error(`Ответ ${answer.status}`);
    await cache.put(BASE + name, answer.clone());
    return await answer.arrayBuffer();
  } catch (error) {
    if (saved) return saved.arrayBuffer();
    throw error;
  }
}

async function load(fresh) {
  const key = await KeyStore.get();
  if (!key) throw new Error('Нет ключа');
  const packed = await KeyStore.decrypt(key, await encrypted('site.bin', fresh));
  const text = new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip')));
  return { key, ...(await text.json()) };
}

/* Старые версии картинок в сохраненном больше не нужны */
async function dropOldImages(images) {
  const used = new Set(Object.values(images).map(n => `${BASE}f/${n}`));
  const cache = await caches.open(CACHE);
  for (const request of await cache.keys())
    if (request.url.startsWith(`${BASE}f/`) && !used.has(request.url)) await cache.delete(request);
}

const reply = (body, path) =>
  new Response(body, { headers: { 'Content-Type': `${TYPES[path.split('.').pop()]}; charset=utf-8`, 'Cache-Control': 'no-store' } });

/* Открытие страницы: берется свежая версия сайта. Не вышло - покажется форма входа */
async function openPage(request, url) {
  if (url.searchParams.has('exit')) {
    site = null;
    await KeyStore.clear();
    await caches.delete(CACHE);
    return Response.redirect(BASE);
  }
  try {
    site = await load(true);
    dropOldImages(site.images).catch(() => {});
    return reply(site.texts['index.html'], 'index.html');
  } catch (error) {
    site = null;
    /* ключ не подошел: пароль сменили */
    if (error.name === 'OperationError') await KeyStore.clear();
    return fetch(request);
  }
}

async function openFile(path, request) {
  site ??= await load(false).catch(() => null);
  if (site?.texts[path] !== undefined) return reply(site.texts[path], path);
  if (site?.images[path]) return reply(await KeyStore.decrypt(site.key, await encrypted(`f/${site.images[path]}`)), path);
  return fetch(request);
}

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || !url.href.startsWith(BASE)) return;
  const path = decodeURIComponent(url.origin + url.pathname).slice(BASE.length);
  if (e.request.mode === 'navigate') {
    if (path === '' || path === 'index.html') e.respondWith(openPage(e.request, url));
  } else e.respondWith(openFile(path, e.request));
});
