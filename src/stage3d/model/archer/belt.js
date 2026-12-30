/**
 * Пояс: широкий ремень, второй ремень наискось, пряжка-лист, сумки с клапанами, набедренные листья.
 */
import { addMesh } from '../../kit/shapes.js';
import { T } from '../../kit/three.js';
import { bell } from './bell.js';
import { noise } from './curves.js';
import { buckle, jewel, rivets, strap } from './details.js';
import { spot, torso, trace } from './maps.js';
import { rimProfile, surface, sweep } from './mesh.js';
import { addPlate, leafWidth } from './plate.js';

const V = T.Vector3,
  TAU = Math.PI * 2,
  pow = (x, e) => Math.sign(x) * Math.abs(x) ** e;

/* Мягкая сумка с клапаном в точке at: полуширина w, полувысота h, глубина d */
function pouch(to, m, at, w, h, d, seed) {
  const box = (u, v) => {
      const a = u * TAU,
        b = (v - 0.5) * Math.PI,
        r = Math.cos(b) ** 0.35,
        sag = 1 + 0.12 * Math.sin(-b);
      return new V(pow(Math.sin(a), 0.5) * r * w * sag, pow(Math.sin(b), 0.6) * h, d + pow(Math.cos(a), 0.55) * r * d * sag + noise(u * 9 + seed, v * 6) * 0.004).applyMatrix4(at.m);
    },
    flap = (x, y, k = 0) => {
      /* y от 0 (сзади сверху) до 1 (край клапана на лицевой стороне) */
      const q = Math.min(1, y / 0.4),
        z = y < 0.4 ? 2.05 * d * Math.sin((q * Math.PI) / 2) : 2.05 * d + 0.006,
        up = y < 0.4 ? h * (0.86 + 0.24 * Math.cos((q * Math.PI) / 2)) : h * (0.86 - (y - 0.4) * 1.75);
      return new V(x * w * 1.07, up, z + 0.006 + k - 0.18 * d * x * x).applyMatrix4(at.m);
    },
    low = x => 1 - 0.24 * x * x;
  addMesh(surface(18, 10, box, (u, v) => 0.55 + 0.45 * v), m.coat, to);
  addMesh(surface(8, 8, (u, v) => flap(u * 2 - 1, v * low(u * 2 - 1))), m.hide, to);
  const edge = Array.from({ length: 17 }, (_, i) => i / 8 - 1).map(x => spot((a, b, k) => flap(a, b * low(a), k), x, 0.995));
  addMesh(sweep(edge, rimProfile(0.006, 0.006, 5)), m.q > 1 ? m.trim : m.strap, to);
  rivets(to, flap, [[0, 0.82]], m.trim, 0.014, 0.002);
}

export function buildBelt(to, m) {
  const loop = f => Array.from({ length: 16 }, (_, i) => [(i / 16) * TAU, f((i / 16) * TAU)]);
  strap(to, torso, loop(() => 2.045), 0.05, m, { h: 0.078, th: 0.014, closed: true, n: 40 });
  if (m.q)
    for (const y of [2.002, 2.088]) addMesh(sweep(trace(torso, loop(() => y), 0.092, 40, true), rimProfile(0.006, 0.006, 5), { closed: true }), m.trim, to);
  const low = a => 1.975 - 0.075 * Math.sin(a + 0.5);
  strap(to, torso, loop(low), 0.026, { strap: m.coat }, { h: 0.098, th: 0.011, closed: true, n: 40 });
  buckle(to, spot(torso, 0.62, low(0.62), 0.112), 0.032, 0.036, m.trim, 0.1);

  pouch(to, m, spot(torso, -0.95, 1.945, 0.09), 0.082, 0.085, 0.03, 1);
  pouch(to, m, spot(torso, -1.62, 1.975, 0.09), 0.066, 0.07, 0.028, 2);
  pouch(to, m, spot(torso, 1.3, 1.9, 0.1), 0.075, 0.08, 0.03, 3);
  pouch(to, m, spot(torso, 2.55, 1.95, 0.09), 0.09, 0.07, 0.032, 4);

  if (m.q < 2) buckle(to, spot(torso, 0, 2.045, 0.096), 0.055, 0.062, m.trim);
  else {
    /* Пряжка: лист вниз, два листа в стороны */
    const at = spot(torso, 0, 2.05, 0.094).m,
      flat = turn => (x, y, h = 0) => {
        const c = Math.cos(turn),
          s = Math.sin(turn),
          X = x * c - y * s;
        return new V(X, x * s + y * c, h - 1.1 * X * X).applyMatrix4(at);
      },
      wing = 0.13 + m.rich * 0.014;
    for (const s of [-1, 1]) addPlate(to, flat(s * 1.42), { y0: 0, y1: wing, half: leafWidth(0.045, 0.35, 0.5), th: 0.012, ridge: 0.012, h: 0.004 }, m, { rim: 0.006 });
    addPlate(to, flat(Math.PI), { y0: -0.085, y1: 0.12 + m.rich * 0.03, half: leafWidth(0.062, 0.4, 0.3), th: 0.014, ridge: 0.018, h: 0.014 }, m, { rim: 0.0075 });
    if (m.rich) jewel(to, spot(flat(0), 0, 0.0, 0.044), 0.026, 0.036, m);
  }
  /* Конец ремня свисает сбоку */
  strap(to, torso, [[0.3, 2.03], [0.36, 1.92], [0.33, 1.78]], 0.022, m, { h: 0.112, n: 12 });
  if (m.q > 3)
    for (const s of [-1, 1])
      for (const [x, y1, w] of [[1.95, 1.72, 0.3], [1.5, 1.66, 0.32]])
        if (s > 0 || x > 1.8) addPlate(to, bell, { y0: 2.03, y1, half: leafWidth(w, 0.35, 0.6), mid: () => s * x, th: 0.013, ridge: 0.022, h: s > 0 && x < 1.8 ? 0.105 : 0.068 }, m, { rim: 0.008, vein: m.rich > 1 ? 2 : 0 });
}
