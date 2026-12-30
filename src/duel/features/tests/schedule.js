/**
 * Тесты запускаются не сразу, а когда человек перестал менять настройки.
 */

/* Отложенный запуск тестов */
export let rt = 0;

/* Состав бойцов поменялся: сохранить, перерисовать, посчитать заново */
export function cancelScheduledTests() {
  clearTimeout(rt);
}

export function scheduleTests(f, ms) {
  clearTimeout(rt);
  rt = setTimeout(f, ms);
}
