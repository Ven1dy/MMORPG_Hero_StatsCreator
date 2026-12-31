/**
 * Высокие сапоги: голенище со складками, отворот листьями, ремни, щиток на голени, острый носок.
 */
import { addMesh } from '../../kit/shapes.js';
import { T } from '../../kit/three.js';
import { RIG, SIDES } from '../rig.js';
import { blend, bone, chain, reshape } from '../sculpt-forms.js';
import { sculpt } from '../sculpt.js';
import { noise, pleat, step } from './curves.js';
import { buckle, jewel, plume, strap } from './details.js';
import { aim, leaf, leg, spot } from './maps.js';
import { rimProfile, shell, surface, sweep } from './mesh.js';
import { addPlate, leafWidth } from './plate.js';

const TAU = Math.PI * 2,
  V = T.Vector3,
  cache = {};

/* Стопа: k от 0 у щиколотки до 1 у пальцев, y - высота */
const along = s => {
  const a = RIG.ankle[s],
    t = RIG.toe[s];
  return (k, y) => [a[0] + (t[0] - a[0]) * k, y, a[2] + (t[2] - a[2]) * k];
};

/* Стопа лепится, подошва идет по ее следу. Форма общая для всех качеств */
function footParts(s) {
  if (cache[s]) return cache[s];
  const on = along(s),
    a = RIG.ankle[s],
    form = blend([
      ...chain([[a[0], 0.34, a[2] - 0.005, 0.112], [...a, 0.112], [...on(-0.14, 0.1), 0.098]], 0.05),
      bone(on(0, 0.19), on(0.7, 0.085), 0.108, 0.09, 0.07),
      bone(on(0.6, 0.07), on(1.02, 0.06), 0.1, 0.068, 0.05),
      bone(on(1.0, 0.055), on(1.32, 0.075), 0.058, 0.02, 0.06),
      bone(on(-0.18, 0.055), on(0.6, 0.055), 0.09, 0.096, 0.05),
    ]),
    box = [a[0] - 0.3, -0.02, a[2] - 0.25, a[0] + 0.45, 0.46, a[2] + 0.62],
    wrinkle = (x, y, z) => 0.007 * Math.sin(y * 58 - z * 34) * Math.exp(-((x - a[0]) ** 2 + (y - 0.2) ** 2 + (z - a[2] - 0.06) ** 2) / 0.018),
    upper = sculpt(reshape(form, (d, x, y, z) => Math.max(d + wrinkle(x, y, z), 0.028 - y, y - 0.35)), box, 0.03),
    /* Подошва: след стопы, найденный лучами из середины */
    mid = new V(...on(0.45, 0)),
    rim = Array.from({ length: 33 }, (_, i) => {
      const d = new V(Math.cos((i / 32) * TAU), 0, Math.sin((i / 32) * TAU));
      let r = 0.05;
      while (r < 0.5 && form(mid.x + d.x * r, 0.05, mid.z + d.z * r) < 0.012) r += 0.004;
      return d.multiplyScalar(r).add(mid);
    }),
    at = (i, r, y) => rim[i].clone().sub(mid).multiplyScalar(r).add(mid).setY(y),
    sole = shell([[0, 0.002], [0.97, 0.002], [1, 0.012], [1, 0.034], [0.93, 0.044]].map(([r, y]) => rim.map((_, i) => at(i, r, y))));
  return (cache[s] = { upper, sole });
}

export function buildBoots(to, m) {
  for (const [k, side] of SIDES) {
    const f = leg(k, side),
      { upper, sole } = footParts(k),
      top = 2.42,
      fold = (a, y) => (pleat(y * 6 + Math.sin(a + 0.6) * 0.8 + noise(a, y * 3 + side) * 0.5) - 0.55) * 0.018 * (0.25 + step(3.2, 3.8, y)),
      wall = (a, y, h = 0) => f(a, y, 0.036 + 0.024 * Math.max(0, -Math.cos(a)) * Math.exp(-(((y - 2.85) / 0.45) ** 2)) + 0.008 * Math.exp(-(((y - 3.35) / 0.2) ** 2)) + fold(a, y) + h);
    addMesh(upper, m.leather, to);
    addMesh(sole, m.strap, to);
    addMesh(surface(22, 24, (u, v) => wall(u * TAU + Math.PI, top + v * 1.52), (u, v) => 0.84 + fold(u * TAU + Math.PI, top + v * 1.52) * 18 - 0.3 * step(0.3, 0.1, v)), m.hide, to);

    /* Отворот: спереди мыс вверх и вниз, по кругу листья */
    const hem = a => 0.3 + 0.16 * Math.abs(Math.cos(a * 1.5)) ** 2.5,
      cuff = (a, v, h = 0) => f(a, top - 0.13 * Math.max(0, Math.cos(a)) ** 3 * (1 - v) + v * hem(a), 0.05 + 0.034 * Math.sin(Math.min(1, v * 1.4) * 1.6) + (m.q ? 0 : noise(a * 5, v * 4) * 0.012) + h);
    addMesh(surface(36, 4, (u, v) => cuff(u * TAU, v), (u, v) => 0.8 + 0.2 * v), m.coat, to);
    for (const v of [0, 0.99]) {
      const line = Array.from({ length: 42 }, (_, i) => spot(cuff, (i / 42) * TAU, v + 0.004));
      addMesh(sweep(line, rimProfile(0.0095, 0.009, 5), { closed: true }), m.q > 1 ? m.trim : m.strap, to);
    }
    /* Ремни на голени и подъеме */
    for (const [y, t] of [[3.2, 0.05], [3.55, -0.05], [3.9, 0.06]]) {
      strap(to, f, Array.from({ length: 10 }, (_, i) => [(i / 10) * TAU, y + t * Math.sin((i / 10) * TAU)]), 0.021, m, { h: 0.056, closed: true, n: 20 });
      buckle(to, spot(f, 1.05, y + t * 0.87, 0.068), 0.022, 0.027, m.trim);
    }
    if (m.q < 2) continue;
    /* Щиток на голени и накладки на носке */
    addPlate(to, f, { y0: 4.02, y1: 2.36, half: leafWidth(0.56, 0.42, 0.5, 0.45), th: 0.014, ridge: 0.034, rise: (s, t) => 0.035 * step(0.5, 0.8, t), h: 0.066, ny: 11 }, m, { rim: 0.0085, vein: [0, 0, 3, 4][m.rich] });
    if (m.q > 3)
      for (const s of [-1, 1]) addPlate(to, f, { y0: 3.9, y1: 2.85, half: leafWidth(0.36, 0.45, 0.4, 0.6), mid: t => s * (0.4 + 0.5 * t), th: 0.012, ridge: 0.02, h: 0.06 }, m, { rim: 0.0075 });
    const on = along(k),
      toe = (a, y, h = 0) => {
        const r = 0.112 - 0.05 * step(0.5, 1.35, y) - 0.03 * step(1.1, 1.4, y) + h,
          c = new V(...on(y, 0.19 - 0.12 * step(-0.1, 0.9, y))),
          w = new V(RIG.toe[k][2] - RIG.ankle[k][2], 0, RIG.ankle[k][0] - RIG.toe[k][0]).normalize();
        return c.addScaledVector(w, Math.sin(a) * r).add(new V(0, Math.cos(a) * r, 0));
      };
    addPlate(to, toe, { y0: 0.42, y1: 1.22, half: leafWidth(1.25, 0.3, 0.75, 0.8), th: 0.01, ridge: 0.014, h: 0.006 }, m, { rim: 0.007 });
    addPlate(to, toe, { y0: 0.08, y1: 0.82, half: leafWidth(1.05, 0.4, 0.7, 0.8), th: 0.01, ridge: 0.016, h: 0.022 }, m, { rim: 0.007 });
    if (m.rich > 1) jewel(to, spot(f, 0, 3.05, 0.128), 0.022, 0.034, m);
    /* Крылышки у щиколотки */
    if (m.q > 6)
      for (let i = 0; i < m.q - 5; i++) {
        const p = f(1.75, 3.62 - i * 0.05, 0.05).toArray(),
          at = aim(p, [side * 0.5, 0.75 - i * 0.2, -0.6], [side, 0, 0.6]);
        if (m.q > 7 && i % 2) plume(to, at, 0.034, 0.34 - i * 0.03, 0.05, m.feather, i);
        else addPlate(to, leaf(at, 2, -0.9), { y0: 0, y1: 0.33 - i * 0.04, half: leafWidth(0.036, 0.35, 0.7, 0.5), th: 0.009, ridge: 0.014, free: true, slim: true }, m, { rim: 0.006 });
      }
  }
}
