/**
 * Какая вкладка открыта и запуск раздела при первом ее показе.
 */

/* Подождать, пока браузер покажет кадр. В скрытом окне кадров нет, поэтому ждать дольше 200 мс не нужно */
export const afterFrame = () =>
  new Promise(ok => {
    requestAnimationFrame(() => setTimeout(ok, 0));
    setTimeout(ok, 200);
  });

/* Вкладка по адресу: char, duel или planner. У планировщика много якорей, поэтому он - все остальное */
export const openTab = () => /^#(char|duel)$/.exec(location.hash)?.[1] ?? 'planner';

/* Выполнить start, когда откроется вкладка tab: сразу, если она уже открыта. Закрытая вкладка не занимает время запуска */
export function onFirstShow(tab, start) {
  if (openTab() === tab) return start();
  addEventListener('hashchange', function check() {
    if (openTab() !== tab) return;
    removeEventListener('hashchange', check);
    start();
  });
}
