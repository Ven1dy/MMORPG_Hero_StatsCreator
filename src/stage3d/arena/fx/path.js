/**
 * Путь снаряда: от точки оружия в момент выстрела до груди врага в момент попадания.
 */
import { targetOf } from './kinds.js';
import { T } from '../../kit/three.js';

/* Высота дуги полета по видам, в единицах сцены. Чего нет, то летит прямо */
const ARC = { arrow: 0.12, spark: 0.2, fire: 0.18, ice: 0.05 };

/* Дорожки одновременных снарядов: вверх и к зрителю */
const LANES = [
  [0, 0],
  [0.34, 0.2],
  [-0.3, -0.15],
  [0.55, -0.3],
];

const SLOTS = 20;

/* Память о выстрелах: откуда вылетел и где тогда стоял враг. Место берется по кругу, новых объектов нет */
export function makePaths() {
  const slots = Array.from({ length: SLOTS }, () => ({ shot: null, from: new T.Vector3(), to: new T.Vector3() }));
  let n = 0;
  return {
    clear() {
      for (const s of slots) s.shot = null;
    },
    /* Запись выстрела s. Первый кадр полета запоминает точку оружия */
    slot(w, s) {
      for (const o of slots) if (o.shot === s) return o;
      const o = slots[(n = (n + 1) % SLOTS)];
      o.shot = s;
      o.from.copy(w.act[s.i].tip);
      o.to.copy(w.act[targetOf(s)].chest);
      return o;
    },
  };
}

/* Точка снаряда в доле пути k (больше 1 - мимо цели). Враг мог сдвинуться: чем ближе снаряд, тем точнее он идет к живой цели */
export function pathPoint(w, o, s, kind, lane, k, out) {
  const a = w.act[s.i],
    { chest } = w.act[targetOf(s)],
    [up, side] = LANES[lane % LANES.length],
    miss = s.k === 'miss' ? 1 : 0,
    m = Math.min(1, Math.max(0, k)),
    bend = Math.sin(Math.PI * m),
    aim = (live, old) => old + (live - old) * m;
  out.x = o.from.x + (aim(chest.x, o.to.x) - a.dir * 0.2 - o.from.x) * k;
  out.y = o.from.y + (aim(chest.y, o.to.y) + miss * 0.95 - o.from.y) * k + bend * ((ARC[kind] || 0) + up);
  out.z = o.from.z + (aim(chest.z, o.to.z) + 0.15 + miss * 0.5 - o.from.z) * k + bend * side;
  return out;
}
