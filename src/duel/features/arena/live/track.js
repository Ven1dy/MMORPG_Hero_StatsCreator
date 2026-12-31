/**
 * Путь бойцов в единицах 3D-сцены: дистанция боя сжата, рывок и прыжок растянуты во времени.
 */
import { clamp, lerp } from '../../../../core/math.js';
import { STEP } from '../../../engine/step.js';

/* Вплотную (2 метра) герои стоят на TOUCH единицах, дальше расстояние растет медленнее метров */
const TOUCH = 2.5;

/* power - степень сжатия: 0.5 для широкого экрана, меньше для узкого */
export const spread = (metres, power) =>
  Math.sign(metres) * TOUCH * (Math.abs(metres) < 2 ? Math.abs(metres) / 2 : (Math.abs(metres) / 2) ** power);

/* Расчет переставляет бойца за один шаг. Здесь: сколько секунд до и после события он движется */
const TRAVEL = { Рывок: [0.3, 0], 'Прыжок назад': [0.16, 0.26] };

const ease = k => k * k * (3 - 2 * k);

/* Номер кадра боя для секунды t, дробный */
export const frameNumber = (t, n) => clamp(t / STEP - 1, 0, n - 1);

/* Места в метрах по кадрам, рывок и прыжок - плавные */
function smoothJumps(fight) {
  const rows = fight.fr.map(s => [s[0][0], s[1][0]]);
  for (const e of fight.log) {
    const way = (e.k === 'dash' || e.k === 'jump') && TRAVEL[e.n];
    if (!way) continue;
    const at = Math.round(e.t / STEP) - 1,
      a = Math.max(0, at - Math.round(way[0] / STEP)),
      b = Math.min(rows.length - 1, at + Math.round(way[1] / STEP)),
      from = rows[a][e.i],
      to = rows[b][e.i];
    for (let k = a + 1; k < b; k++) rows[k][e.i] = lerp(from, to, ease((k - a) / (b - a)));
  }
  return rows;
}

/* Путь боя. Шаг бойца в сцене равен изменению сжатого расстояния от его собственного шага,
   поэтому тот, кто стоит в расчете, стоит и на экране. Середина всего пути - в нуле сцены */
export function makeTrack(fight, power = 0.5) {
  const rows = smoothJumps(fight),
    half = spread(rows[0][1] - rows[0][0], power) / 2,
    at = [[-half, half]];
  for (let k = 1; k < rows.length; k++) {
    const [a, b] = rows[k - 1],
      [c, d] = rows[k],
      [x, y] = at[k - 1];
    at.push([x - spread(b - c, power) + spread(b - a, power), y + spread(d - c, power) - spread(b - c, power)]);
  }
  let low = Infinity,
    high = -Infinity;
  for (const [x, y] of at) {
    low = Math.min(low, (x + y) / 2);
    high = Math.max(high, (x + y) / 2);
  }
  /* Кадры телепорта: место в них меняется мгновенно, без промежуточных точек */
  const cuts = new Set(fight.log.filter(e => e.n === 'Телепорт').map(e => Math.round(e.t / STEP) - 1));
  return { rows, cuts, at: at.map(p => p.map(x => x - (low + high) / 2)) };
}

/* Места обоих бойцов в секунду t */
export function placesAt({ at, cuts }, t) {
  const k = frameNumber(t, at.length),
    n = Math.floor(k + 1e-6),
    a = at[n],
    b = at[Math.min(at.length - 1, n + 1)];
  return cuts.has(n + 1) ? a : a.map((x, i) => lerp(x, b[i], Math.max(0, k - n)));
}

/* Метры между бойцами в секунду t */
export function metresAt({ rows }, t) {
  const [a, b] = rows[Math.round(frameNumber(t, rows.length))];
  return Math.abs(b - a);
}
