/**
 * Замена import() в опубликованном сайте. Упаковщик вставляет этот текст в main.js после runtime.js.
 * __FILES: модуль -> файлы сборки, в которых лежит он и его импорты.
 */
/* global __FILES, __run, __ns */

const __loads = new Map();
let __line = Promise.resolve();

/* Сайт обновился, пока страница открыта: файлов прежней сборки больше нет. Страница открывается заново, не чаще раза на сборку */
const __refresh = async () => {
  const mine = new URL('.', import.meta.url).pathname.split('/').at(-2);
  const page = await fetch(location.pathname, { cache: 'no-store' }).then(r => (r.ok ? r.text() : ''));
  if (!page.includes('/main.js') || page.includes(mine) || sessionStorage.getItem('mmo-old-build') === mine) return;
  sessionStorage.setItem('mmo-old-build', mine);
  location.reload();
};

const __fetch = files =>
  Promise.all(files.map(f => import(f))).catch(e => {
    __refresh().catch(() => {});
    throw e;
  });

/* Модули выполняются по очереди: два раздела могут одновременно ждать общий модуль с await верхнего уровня */
const __load = id => {
  if (!__loads.has(id)) {
    const files = __fetch(__FILES[id]).catch(e => {
      __loads.delete(id);
      throw e;
    });
    const run = files.then(() => (__line = __line.catch(() => {}).then(() => __run(id))));
    __loads.set(id, run.then(() => __ns(id)));
  }
  return __loads.get(id);
};
