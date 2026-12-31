/**
 * Журнал боя -> движения бойцов: какое движение, когда момент удара, сколько длятся подготовка и возврат.
 */
import { flightTime, isShot } from './shots.js';
import { STAFF_SPELLS } from '../../../engine/skills.js';
import { STEP } from '../../../engine/step.js';
import { ACTIONS } from '../../../../stage3d/motion/actions.js';

/* Имя записи журнала -> движение. Обычный удар воина чередует slash и slash2 */
const NAMES = {
  Удар: 'slash',
  'Мощный удар': 'heavy',
  Рывок: 'dash',
  Выстрел: 'shot',
  'Меткий выстрел': 'aim',
  'Прыжок назад': 'leap',
  'Ледяная волна': 'nova',
  Телепорт: 'blink',
  Метеорит: 'meteor',
  Искра: 'bolt',
  'Глухая защита': 'buff',
  'Львиный рык': 'buff',
  ...Object.fromEntries(STAFF_SPELLS.map(n => [n, 'bolt'])),
};

/* Записи, после которых боец двигается сам. Яд, огонь, отражение и лечение движения не вызывают */
const OWN = new Set(['dmg', 'miss', 'parry', 'jump', 'dash', 'buff']);

/* Защитные движения уступают ударам: ближе этого времени к удару они не показываются */
const MINOR = { parry: 0.3, buff: 0.45 };

/* Движение по записи журнала, null - движения нет */
export const actionOf = e => (OWN.has(e.k) && e.x !== 'dot' && NAMES[e.n]) || null;

/* Все движения бойца i по порядку: { name, at, e }, at - секунда удара или выпуска снаряда */
function collect(log, i, metres) {
  const main = [],
    minor = [];
  for (const e of log) {
    const name = e.i === i ? actionOf(e) : e.k === 'parry' ? 'parry' : null;
    if (!name) continue;
    const at = isShot(e) ? Math.max(STEP, e.t - flightTime(e, metres(e.t))) : e.t,
      to = name in MINOR ? minor : main;
    /* Двойной удар и второй снаряд того же мига - одно движение */
    if (to.length && at - to[to.length - 1].at < STEP * 0.9) continue;
    to.push({ name, at, e });
  }
  for (const a of minor) if (!main.some(m => !(m.name in MINOR) && Math.abs(m.at - a.at) < MINOR[a.name])) main.push(a);
  main.sort((a, b) => a.at - b.at);
  let hits = 0;
  for (const a of main) if (a.name === 'slash' && hits++ % 2) a.name = 'slash2';
  return main;
}

/* Сколько секунд перед at боец свободен от оглушения, не больше most: во льду замах не начинается */
function freeBefore(frames, i, at, most) {
  let s = STEP;
  for (let k = Math.min(frames.length - 1, Math.round(at / STEP) - 2); k >= 0 && s < most && !frames[k][i][4]; k--)
    s += STEP;
  return Math.min(most, s, at);
}

/* Движения бойца i с началом и концом: { name, at, from, to, e }. metres(t) - расстояние между бойцами */
export function planActions(fight, i, metres) {
  const list = collect(fight.log, i, metres);
  for (const a of list) {
    const { time, hit } = ACTIONS[a.name];
    a.from = a.at - freeBefore(fight.fr, i, a.at, time * hit);
    a.to = a.at + time * (1 - hit);
  }
  for (let k = 1; k < list.length; k++) {
    const a = list[k - 1],
      b = list[k],
      need = a.to - a.at + (b.at - b.from),
      gap = b.at - a.at;
    if (need > gap) a.to = b.from = a.at + ((a.to - a.at) / need) * gap;
  }
  return list;
}

/* Движение в секунду t или null */
export function actionAt(list, t) {
  let a = 0,
    b = list.length - 1;
  while (a <= b) {
    const m = (a + b) >> 1;
    if (t < list[m].from) b = m - 1;
    else if (t >= list[m].to) a = m + 1;
    else return list[m];
  }
  return null;
}

/* Доля движения от 0 до 1. В секунду at она равна доле удара из ACTIONS, как бы движение ни сжали соседи */
export function progress(a, t) {
  const { hit } = ACTIONS[a.name];
  return t <= a.at
    ? hit * (1 - (a.at - t) / Math.max(1e-6, a.at - a.from))
    : hit + ((1 - hit) * (t - a.at)) / Math.max(1e-6, a.to - a.at);
}
