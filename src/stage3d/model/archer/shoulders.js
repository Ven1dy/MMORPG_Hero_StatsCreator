/**
 * Наплечники из листьев внахлест, снизу вверх. Левый крупнее. С качества 7 над плечом растут крылья.
 */
import { addMesh } from '../../kit/shapes.js';
import { SIDES } from '../rig.js';
import { noise, step } from './curves.js';
import { jewel, rivets, strap } from './details.js';
import { aim, arm, leaf, spot } from './maps.js';
import { surface } from './mesh.js';
import { addPlate, leafWidth } from './plate.js';
import { addWings } from './shoulder-wings.js';

/* Ряды снизу вверх: повороты листьев вокруг плеча (0 наружу, плюс вперед), длина, ширина, загиб, высота, подъем */
const ROWS = [
  { az: [-1.3, 1.3, -0.68, 0.68, 0], l: 0.6, w: 0.135, curl: 2.5, lift: 0.0, up: 0.22 },
  { az: [-1.05, 1.05, 0], l: 0.5, w: 0.15, curl: 2.6, lift: 0.035, up: 0.3 },
  { az: [-0.62, 0.62, 0], l: 0.41, w: 0.14, curl: 2.7, lift: 0.068, up: 0.4 },
  { az: [0], l: 0.33, w: 0.125, curl: 2.7, lift: 0.1, up: 0.5 },
];

function petal(to, m, side, az, { l, w, curl, lift, up }, k, vein) {
  const c = Math.cos(az),
    s = Math.sin(az),
    base = [side * (0.42 - 0.1 * c), 2.965 + lift * k, 0.05 * s],
    map = leaf(aim(base, [side * c, up, s], [-side * c * up, 1, -s * up], k), 3.4, curl + 0.5 * Math.abs(s));
  addPlate(to, map, { y0: 0, y1: l * (1 - 0.14 * Math.abs(s)), half: leafWidth(w, 0.45, 0.55, 0.6), th: 0.015, ridge: 0.032, free: true, ny: 7 }, m, { rim: 0.0095, vein });
  return map;
}

/* Сколько рядов у какого качества: нижние ряды кожаные, верхние металл */
const rowsOf = q => (q === 0 ? [1] : q < 3 ? [0, 1] : q < 6 ? [0, 1, 2] : [0, 1, 2, 3]);

export function buildShoulders(to, m) {
  for (const [key, side] of SIDES) {
    const k = (side > 0 ? 1.12 : 0.9) * (1 + Math.max(0, m.q - 3) * 0.016),
      f = arm(key, side),
      rows = m.q === 0 && side < 0 ? [] : rowsOf(m.q);
    /* Мягкая подложка на плече */
    addMesh(
      surface(20, 6, (u, v) => f(u * Math.PI * 2, 0.5 + v * 1.1, 0.034 + 0.018 * Math.sin(v * Math.PI) + noise(u * 9, v * 5) * 0.004), (u, v) => 0.8 - 0.4 * step(0.6, 1, v)),
      m.hide,
      to,
    );
    let top;
    rows.forEach((r, i) => {
      const last = i === rows.length - 1,
        soft = m.q && m.q < 5 && i === 0,
        look = soft ? { ...m, face: m.coat } : m;
      for (const az of ROWS[r].az) top = petal(to, look, side, az, ROWS[r], k, !az && m.rich > 1 ? 3 : 0);
    });
    if (m.q === 0) strap(to, f, Array.from({ length: 8 }, (_, i) => [(i / 8) * Math.PI * 2, 1.5]), 0.022, m, { h: 0.05, closed: true, n: 22 });
    if (top && m.rich > 1) jewel(to, spot(top, 0, 0.13, 0.04), 0.034 * k, 0.056 * k, m);
    else if (top) rivets(to, top, [[0, 0.09], [-0.06, 0.13], [0.06, 0.13]], m.trim, 0.013, 0.028);
    if (m.q > 3) addWings(to, m, side, k);
  }
}
