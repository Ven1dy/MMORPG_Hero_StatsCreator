/**
 * Паузы в долгой работе: браузер успевает нарисовать кадр и ответить на действия.
 */

export const pause = ms => new Promise(r => setTimeout(r, ms));

/* Дольше этого подряд, мс, работа не идет */
const SLICE = 12;

/* Возвращает функцию: вызывать между шагами работы. Пауза делается, только когда шаги заняли SLICE */
export function breather() {
  let from = performance.now();
  return async () => {
    if (performance.now() - from < SLICE) return;
    await pause(0);
    from = performance.now();
  };
}
