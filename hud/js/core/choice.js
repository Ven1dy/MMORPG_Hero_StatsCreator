/**
 * Выбор игрока из списка имен: сначала адрес страницы, затем сохраненное значение, затем первое имя списка.
 */
export function createChoice({ key, param, names }) {
  const pick = (search, saved) => [new URLSearchParams(search).get(param), saved].find(x => names.includes(x)) ?? names[0];

  const stored = () => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };

  /* Выбор попадает в адрес, чтобы ссылкой можно было поделиться */
  function save(name) {
    const url = new URL(location.href);
    url.searchParams.set(param, name);
    history.replaceState(null, '', url);
    try {
      localStorage.setItem(key, name);
    } catch {
      /* Хранилище закрыто: выбор остается в адресе */
    }
  }
  return { pick, save, start: () => pick(location.search, stored()) };
}
