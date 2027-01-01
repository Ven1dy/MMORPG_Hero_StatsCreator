/**
 * Заглушка браузера для node: память localStorage, пустая страница, адрес. Импортируется в тесте первой строкой.
 */

const memory = new Map();
const elements = new Map();
const define = (name, value) => Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });

define('localStorage', {
  getItem: key => memory.get(String(key)) ?? null,
  setItem: (key, value) => void memory.set(String(key), String(value)),
  removeItem: key => void memory.delete(String(key)),
  clear: () => memory.clear(),
  key: i => [...memory.keys()][i] ?? null,
  get length() {
    return memory.size;
  },
});
define('window', globalThis);
define('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
define('IntersectionObserver', class {
  observe() {}
  disconnect() {}
});
define('addEventListener', () => {});
define('removeEventListener', () => {});
define('location', { href: 'http://localhost/', origin: 'http://localhost', pathname: '/', search: '', hash: '' });
define('history', { state: null, replaceState() {}, pushState() {} });
define('document', {
  baseURI: 'http://localhost/',
  hidden: false,
  /* Страница уже загружена: иначе src/core/webgl.js ждет ее 4 с и держит процесс теста */
  readyState: 'complete',
  getElementById: id => elements.get(id) ?? null,
  querySelector: () => null,
  querySelectorAll: () => [],
  addEventListener() {},
  removeEventListener() {},
});

/* Элемент страницы, который ждет проверяемый код: addElement('bag') вернет объект, куда попадут textContent и innerHTML */
export function addElement(id) {
  const element = { id, textContent: '', innerHTML: '', hidden: false, dataset: {}, style: {} };
  elements.set(id, element);
  return element;
}

/* Запись браузера: положить до импорта модуля состояния, прочитать после */
export const saveRecord = (key, value) => void memory.set(key, typeof value === 'string' ? value : JSON.stringify(value));

export const readRecord = key => JSON.parse(memory.get(key) ?? 'null');

export const clearBrowser = () => {
  memory.clear();
  elements.clear();
};
