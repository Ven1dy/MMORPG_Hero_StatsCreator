/**
 * Подписка на события: on(имя, обработчик) и emit(имя, данные).
 */
export function createBus() {
  const list = new Map();
  return {
    on(name, run) {
      if (!list.has(name)) list.set(name, []);
      list.get(name).push(run);
    },
    emit(name, data) {
      for (const run of list.get(name) ?? []) run(data);
    },
  };
}
