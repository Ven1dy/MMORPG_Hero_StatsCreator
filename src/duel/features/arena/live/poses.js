/**
 * Поза каждого бойца в секунду t: чистая функция журнала и кадров боя, накопленного состояния нет.
 */
import { actionAt, planActions, progress } from './actions.js';
import { planMarks } from './marks.js';
import { planShots } from './shots.js';
import { frameNumber, makeTrack, metresAt, placesAt } from './track.js';
import { clamp } from '../../../../core/math.js';

/* Поворот к врагу от камеры, радиан: видно и лицо, и куда направлен удар */
const TURN = 1.08;

/* Сколько секунд после конца боя длятся падение и подъем победителя */
const FALL = 0.95,
  WIN_FROM = 0.35,
  WIN = 0.7;

const smooth = k => k * k * (3 - 2 * k);

/* Все, что нужно показу, считается один раз на бой. power - сжатие дистанции */
export function planFight(fight, power) {
  const track = makeTrack(fight, power),
    metres = t => metresAt(track, t);
  return {
    fight,
    track,
    actions: [0, 1].map(i => planActions(fight, i, metres)),
    shots: planShots(fight.log, metres),
    marks: planMarks(fight.log, t => placesAt(track, t)),
    wounds: [0, 1].map(i =>
      fight.log
        .filter(e => e.k === 'dmg' && e.i !== i && e.x !== 'dot' && e.n !== 'Отражение' && e.v > 0)
        .map(e => ({ t: e.t, power: (e.cr || e.x === 'big' || e.x === 'heavy' ? 1 : 0.6) * (e.bl ? 0.5 : 1) })),
    ),
  };
}

/* Доля кадров вокруг t, где test истинно: признак из расчета нарастает и спадает плавно */
export function blend(frames, t, reach, test) {
  const k = frameNumber(t, frames.length),
    n = 6;
  let sum = 0;
  for (let j = 0; j <= n; j++) {
    const at = Math.round(k + (j / n - 0.5) * 2 * reach);
    if (test(frames[clamp(at, 0, frames.length - 1)])) sum++;
  }
  return sum / (n + 1);
}

/* Отклик на урон: быстро нарастает к моменту удара и спадает за треть секунды */
function woundAt(list, t) {
  let v = 0;
  for (let k = list.length - 1; k >= 0 && list[k].t > t - 0.4; k--) {
    const d = t - list[k].t;
    if (d < -0.03) continue;
    v = Math.max(v, list[k].power * (d < 0.03 ? (d + 0.03) / 0.06 : (1 - (d - 0.03) / 0.37) ** 2));
  }
  return v;
}

/* Сторона врага: 1 - справа, -1 - слева. При смене сторон число плавно проходит через ноль */
function sideAt(track, i, t) {
  let sum = 0;
  for (let j = -2; j <= 2; j++) {
    const p = placesAt(track, t + j * 0.06);
    sum += p[1 - i] - p[i] === 0 ? (i ? -1 : 1) : Math.sign(p[1 - i] - p[i]);
  }
  return sum / 5;
}

/* Скорость по x в единицах сцены в секунду. Телепорт скоростью не считается */
function speedAt(track, i, t, side) {
  const a = placesAt(track, t - 0.05),
    b = placesAt(track, t + 0.05),
    k = Math.round(frameNumber(t, track.at.length));
  if ([k - 1, k, k + 1, k + 2].some(n => track.cuts.has(n))) return 0;
  return ((b[i] - a[i]) / 0.1) * (Math.sign(side) || 1);
}

/* Боец i в секунду t: x - место, turn - поворот по y, pose - поза для рига, side - сторона врага.
   t больше длины боя - секунды после него: проигравший падает, победитель празднует. calm - без отдачи и покачиваний */
export function fighterAt(plan, i, t, calm = false) {
  const { fight, track } = plan,
    end = fight.t,
    now = Math.min(t, end),
    after = Math.max(0, t - end),
    side = sideAt(track, i, now),
    x = placesAt(track, now)[i],
    run = after ? 0 : speedAt(track, i, now, side),
    a = actionAt(plan.actions[i], t),
    lost = fight.win === 1 - i,
    flag = (reach, test) => (after ? 0 : blend(fight.fr, now, reach, s => test(s[i]))),
    still = lost ? 1 - smooth(clamp(after / 0.25, 0, 1)) : 1;
  return {
    x,
    side,
    turn: side * TURN,
    pose: {
      t: calm ? 0 : t,
      path: x * (Math.sign(side) || 1),
      speed: Math.abs(run) < 0.15 ? 0 : Math.abs(run),
      dir: run < 0 ? -1 : 1,
      action: a && still ? { name: a.name, k: clamp(progress(a, t), 0, 1) } : null,
      hit: calm ? 0 : woundAt(plan.wounds[i], t) * still,
      stun: flag(2, s => s[4] === 1),
      ice: flag(1, s => s[4] === 2),
      guard: flag(3, s => s[6]),
      cast: flag(2, s => s[7]),
      fall: lost ? smooth(clamp(after / FALL, 0, 1)) : 0,
      win: fight.win === i ? smooth(clamp((after - WIN_FROM) / WIN, 0, 1)) : 0,
    },
  };
}

/* Бойцы до боя: стоят на расстоянии gap метров лицом друг к другу */
export const restingFighter = (i, half, t) => ({
  x: i ? half : -half,
  side: i ? -1 : 1,
  turn: i ? -TURN : TURN,
  pose: { t, path: 0, speed: 0, dir: 1, action: null, hit: 0, stun: 0, ice: 0, guard: 0, cast: 0, fall: 0, win: 0 },
});
