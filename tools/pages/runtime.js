/**
 * Запуск упакованных модулей в браузере. Упаковщик вставляет этот текст в начало main.js и файлов потоков.
 * Порядок выполнения, циклы импортов и единственный запуск каждого модуля такие же, как у обычных модулей.
 */

const __modules = new Map();
const __NEW = 0,
  __QUEUED = 1,
  __DONE = 2;

/* make выполняется до первого yield: функции модуля уже доступны, остальной код ждет __run */
const __def = (id, deps, make) => {
  if (__modules.has(id)) return;
  const m = { deps, state: __NEW, late: [] };
  m.body = make((ns, link) => Object.assign(m, { ns, link }));
  m.body.next();
  __modules.set(id, m);
};

const __ns = id => __modules.get(id).ns;

let __linking = null;

/* Экспорты модуля для импорта. В цикле модуль еще не выполнен: сейчас доступны функции, остальное придет после его запуска */
const __from = id => {
  const m = __modules.get(id);
  if (m.state === __DONE) return m.ns;
  m.late.push(__linking);
  const ready = {};
  for (const name in m.ns)
    try {
      ready[name] = m.ns[name];
    } catch {
      /* переменная еще не объявлена */
    }
  return ready;
};

const __link = m => {
  __linking = m;
  m.link();
};

/* Невыполненные модули в порядке запуска: сначала то, что импортируется */
const __collect = (id, list) => {
  const m = __modules.get(id);
  if (m.error) throw m.error;
  if (m.state !== __NEW) return list;
  m.state = __QUEUED;
  for (const next of m.deps) __collect(next, list);
  list.push(m);
  return list;
};

const __finish = m => {
  m.state = __DONE;
  for (const importer of new Set(m.late.splice(0))) __link(importer);
};

/* Выполнить модуль со всем, что он импортирует. Обещание возвращается, только если встретился await верхнего уровня */
const __run = id => {
  const list = __collect(id, []);
  const failed = (i, error) => {
    list[i].error = error ?? new Error('Модуль не выполнился');
    for (const m of list.slice(i + 1)) m.state = __NEW;
    throw error;
  };
  const from = start => {
    for (let i = start; i < list.length; i++) {
      const m = list[i];
      let result;
      try {
        __link(m);
        result = m.body.next();
      } catch (e) {
        failed(i, e);
      }
      if (result.then)
        return result.then(
          () => (__finish(m), from(i + 1)),
          e => failed(i, e),
        );
      __finish(m);
    }
  };
  return from(0);
};
