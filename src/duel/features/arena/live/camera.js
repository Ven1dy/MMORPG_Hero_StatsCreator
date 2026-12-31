/**
 * Куда смотрит камера живого боя: середина между бойцами, ширина кадра, наезд в конце и тряска.
 */
import { frameNumber, placesAt } from './track.js';
import { clamp } from '../../../../core/math.js';
import { STEP } from '../../../engine/step.js';

/* Кадр следит за бойцами заранее. Места не дальше NEAR секунд от нынешней входят в кадр целиком,
   к REACH секундам их влияние плавно падает до нуля */
const NEAR = 0.15,
  REACH = 0.6,
  SIDE = Math.round(REACH / STEP);

/* Проигравший падает от врага: столько единиц сцены занимает лежащий */
const LYING = 1.6;

const smooth = k => k * k * (3 - 2 * k);

/* Левый и правый край движения бойцов вокруг секунды t. Рывок и телепорт раздвигают кадр заранее и плавно */
function edges(track, t) {
  const { at } = track,
    list = [];
  for (let j = -SIDE; j <= SIDE; j++) {
    const s = t + j * STEP,
      p = j ? at[Math.round(frameNumber(s, at.length))] : placesAt(track, t);
    list.push([Math.min(...p), Math.max(...p), 1 - smooth(clamp((Math.abs(j * STEP) - NEAR) / (REACH - NEAR), 0, 1))]);
  }
  const middle = list.reduce((sum, [l, r]) => sum + (l + r) / 2, 0) / list.length;
  return [
    middle + Math.min(...list.map(([l, , w]) => (l - middle) * w)),
    middle + Math.max(...list.map(([, r, w]) => (r - middle) * w)),
  ];
}

/* Крит и сильный удар трясут камеру четверть секунды: сила от 0 до 1 */
function shakeAt(log, t) {
  let v = 0;
  for (const e of log) {
    const d = t - e.t;
    if (d < 0) break;
    if (d > 0.28 || e.k !== 'dmg') continue;
    const power = e.x === 'big' ? 1 : e.cr ? 0.6 : e.x === 'heavy' ? 0.45 : 0;
    v = Math.max(v, power * (1 - d / 0.28) ** 2);
  }
  return v;
}

/* { x - середина, gap - ширина, которую занимают бойцы, push - наезд 0..1, lean - сдвиг к победителю -1..1, shake - тряска 0..1 } */
export function cameraAt(plan, t, calm) {
  const { fight, track } = plan,
    now = Math.min(t, fight.t),
    e = edges(track, now),
    push = fight.win < 0 ? 0 : smooth(clamp((t - fight.t + 0.25) / 0.9, 0, 1)),
    last = track.at[track.at.length - 1],
    side = fight.win < 0 ? 0 : Math.sign(last[fight.win] - last[1 - fight.win]);
  if (side) e[side < 0 ? 1 : 0] -= side * LYING * push;
  return {
    x: (e[0] + e[1]) / 2,
    gap: e[1] - e[0],
    push,
    lean: side * push,
    shake: calm ? 0 : shakeAt(fight.log, t),
  };
}
