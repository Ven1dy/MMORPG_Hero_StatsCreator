/**
 * Следы на полу после сильных ударов: гарь, иней, трещины. План считается один раз на бой из журнала и мест бойцов.
 */
import { chance } from '../../../../stage3d/arena/fx/timing.js';
import { isBig, kindOf, targetOf } from '../../../../stage3d/arena/fx/kinds.js';

/* Сколько секунд виден след */
export const MARK_LIFE = 12;

/* Сколько следов видно сразу: при новом самый старый исчезает */
export const MARK_LIMIT = 8;

/* Удары в одно место за это время дают один след */
const SAME = { near: 0.7, time: 2.5 };

/* Вид удара -> [вид следа, радиус, след остается только после крита или усиленного удара] */
const TRACE = {
  meteor: ['scorch', 2.5, false],
  dragon: ['scorch', 1.7, false],
  fire: ['scorch', 1.35, true],
  bolt: ['scorch', 1.2, true],
  hydra: ['void', 1.2, false],
  void: ['void', 1.35, true],
  nova: ['frost', 2.2, false],
  ice: ['frost', 1.4, true],
  blade: ['fissure', 1.5, true],
  aim: ['fissure', 0.8, true],
};

function traceOf(e) {
  const kind = kindOf(e),
    t = TRACE[kind];
  /* Метеорит бьет в пол и при промахе */
  if (!t || (e.k !== 'dmg' && !(kind === 'meteor' && e.k === 'miss'))) return null;
  return t[2] && !e.cr && !isBig(e) ? null : t;
}

/* Следы боя по порядку: { t, end, kind, x, z, r, turn }. places(t) - места обоих бойцов в секунду t */
export function planMarks(log, places) {
  const out = [];
  log.forEach((e, k) => {
    const trace = traceOf(e);
    if (!trace) return;
    const [kind, r] = trace,
      x = places(e.t)[targetOf(e)],
      old = out.findLast(m => m.kind === kind && e.t - m.t < SAME.time && Math.abs(m.x - x) < SAME.near);
    if (old) return;
    out.push({ t: e.t, end: e.t + MARK_LIFE, kind, x, z: 0.1 + chance(k, 3) * 0.3, r: r * (0.9 + chance(k, 4) * 0.2), turn: chance(k, 5) * 6.28 });
  });
  /* Лишний старый след гаснет к появлению нового */
  out.forEach((m, k) => {
    const next = out[k + MARK_LIMIT];
    if (next) m.end = Math.min(m.end, Math.max(m.t + 0.5, next.t));
  });
  return out;
}

/* Сила следа в секунду t: появляется вместе с ударом, последние три секунды гаснет */
export const markPower = ({ t, end }, now) =>
  now < t || now >= end ? 0 : Math.min(1, (now - t) / 0.08) * Math.min(1, (end - now) / 3);
