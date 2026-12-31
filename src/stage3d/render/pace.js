/**
 * Плавность: если видеокарта не успевает, картинка рисуется меньшим числом точек.
 */

/* Последняя ступень четкости из size.js */
const LAST = 3;

/* Кадров в одном замере. Берется середина: редкие рывки от сборки мусора и загрузок не считаются */
const FRAMES = 45;

/* Медленнее 40 кадров в секунду - ступень вниз, быстрее 57 - запас есть */
const SLOW = 25,
  FAST = 17.5;

/* Через сколько быстрых замеров подряд попробовать вернуть четкость: около 25 секунд */
const RETRY = 33;

/* floor - ступень, выше которой уже пробовали подняться и не успели */
export const makePace = () => ({ times: [], good: 0, floor: -1, tried: false });

/* После остановки сцены замер начинается заново */
export const restPace = p => {
  p.times.length = 0;
  p.good = 0;
};

/* Ступень в пределах выбранной графики */
export const limitDetail = (detail, { best, worst }) => Math.min(worst, Math.max(best, detail));

/* ms - время с прошлого кадра, detail - ступень сейчас, best и worst - пределы из выбранной графики. Возвращает нужную ступень */
export function keepPace(p, detail, ms, { best, worst } = { best: 0, worst: LAST }) {
  if (detail < best || detail > worst) return limitDetail(detail, { best, worst });
  if (p.times.push(ms) < FRAMES) return detail;
  const mid = p.times.sort((a, b) => a - b)[FRAMES >> 1];
  p.times.length = 0;
  if (mid > SLOW && detail < worst) {
    if (p.tried) p.floor = detail;
    p.good = 0;
    p.tried = false;
    return detail + 1;
  }
  p.good = mid < FAST ? p.good + 1 : 0;
  if (p.good < RETRY || detail === best || detail - 1 <= p.floor) return detail;
  p.good = 0;
  p.tried = true;
  return detail - 1;
}
