/**
 * Задержка наведения: карточка открывается, когда мышь задержалась на элементе, а не пролетела над ним.
 */

/* Сколько мышь стоит на месте до открытия, мс, и какой сдвиг в пикселях считается дрожанием руки */
export const REST_DELAY = 200;
const SHAKE = 6;

/* Ожидание одно на набор подсказок: указатель бывает только в одном месте */
export function createRest() {
  let now = null;
  const cancel = () => {
    clearTimeout(now?.timer);
    now = null;
  };
  /* Вызывается и при наведении, и при каждом движении: заметный сдвиг начинает отсчет заново */
  const wait = (el, { clientX: x, clientY: y }, open) => {
    if (now?.el === el && Math.hypot(x - now.x, y - now.y) < SHAKE) return;
    cancel();
    const timer = setTimeout(() => {
      now = null;
      /* пока ждали, экран мог перерисоваться */
      if (el.isConnected) open(el);
    }, REST_DELAY);
    now = { el, x, y, timer };
  };
  return { wait, cancel, waits: el => !!el && now?.el === el };
}
