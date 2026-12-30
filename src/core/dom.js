/**
 * Короткий доступ к элементам страницы.
 */

export const $ = id => document.getElementById(id);

/* Подключить обычный скрипт (не модуль). Обещание срабатывает после загрузки */
export const loadScript = src =>
  new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = ok;
    s.onerror = () => fail(new Error('Не загрузился ' + src));
    document.head.append(s);
  });

/* Полный адрес картинки. Нужен для url() в переменных CSS: иначе путь считается от папки файла стилей */
export const assetUrl = path => new URL(path, document.baseURI).href;
