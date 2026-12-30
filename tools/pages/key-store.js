/**
 * Ключ сайта в браузере. Хранится так, что прочитать его скриптом нельзя, можно только расшифровывать.
 * Файл нужен и форме входа, и service worker, поэтому это обычный скрипт, а не модуль.
 */
const KeyStore = {
  open: () =>
    new Promise((done, fail) => {
      const q = indexedDB.open('site-key', 1);
      q.onupgradeneeded = () => q.result.createObjectStore('keys');
      q.onsuccess = () => done(q.result);
      q.onerror = () => fail(q.error);
    }),
  async run(mode, work) {
    const db = await KeyStore.open();
    try {
      return await new Promise((done, fail) => {
        const t = db.transaction('keys', mode);
        const q = work(t.objectStore('keys'));
        t.oncomplete = () => done(q.result);
        t.onerror = t.onabort = () => fail(t.error);
      });
    } finally {
      db.close();
    }
  },
  get: () => KeyStore.run('readonly', s => s.get('site')),
  set: key => KeyStore.run('readwrite', s => s.put(key, 'site')),
  clear: () => KeyStore.run('readwrite', s => s.delete('site')),
  async decrypt(key, data) {
    return crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.slice(0, 12) }, key, data.slice(12));
  },
};
