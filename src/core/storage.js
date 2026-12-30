/**
 * Память браузера: чтение и запись JSON без падений.
 */

/* Прочитать запись браузера; null, если ее нет или она испорчена */
export const readJson = key => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch (e) {
    return null;
  }
};

export const writeJson = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    /* память браузера закрыта: работаем без сохранения */
  }
};
