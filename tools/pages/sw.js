/**
 * Отключение прежнего service worker. Раньше сайт открывался по паролю, и service worker с этим адресом
 * остался в браузерах тех, кто входил: без замены он показывал бы им сохраненную старую версию.
 * Этот файл удаляет сохраненные файлы и ключ, снимает регистрацию и перезагружает открытые вкладки.
 */
self.addEventListener('install', () => self.skipWaiting());

async function retire() {
  await caches.delete('site-encrypted');
  indexedDB.deleteDatabase('site-key');
  await self.clients.claim();
  const tabs = await self.clients.matchAll({ type: 'window' });
  await self.registration.unregister();
  /* Ответ не ждем: загрузка страницы сама ждет окончания activate */
  for (const tab of tabs) tab.navigate(tab.url).catch(() => {});
}

self.addEventListener('activate', e => e.waitUntil(retire()));
