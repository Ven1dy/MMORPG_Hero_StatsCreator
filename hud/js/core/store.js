/**
 * Сохраненные настройки игрока. Если хранилище закрыто, выбор действует до перезагрузки страницы.
 */
export function readText(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeText(key, text) {
  try {
    localStorage.setItem(key, text);
  } catch {
    /* Хранилище закрыто */
  }
}

export function readJson(key) {
  try {
    return JSON.parse(readText(key));
  } catch {
    return null;
  }
}

export const writeJson = (key, value) => writeText(key, JSON.stringify(value));
