/**
 * Выбор игрока из списка имен: сначала адрес страницы, затем сохраненное значение, затем первое имя списка.
 */
import { readText, writeText } from './store.js';

export function createChoice({ key, param, names }) {
  const pick = (search, saved) => [new URLSearchParams(search).get(param), saved].find(x => names.includes(x)) ?? names[0];

  /* Выбор попадает в адрес, чтобы ссылкой можно было поделиться */
  function save(name) {
    const url = new URL(location.href);
    url.searchParams.set(param, name);
    history.replaceState(null, '', url);
    writeText(key, name);
  }
  return { pick, save, start: () => pick(location.search, readText(key)) };
}
