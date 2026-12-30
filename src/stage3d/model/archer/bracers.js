/**
 * Наручи: кожаная основа со шнуровкой, листовидные пластины к локтю, ремни.
 */
import { addMesh } from '../../kit/shapes.js';
import { SIDES } from '../rig.js';
import { noise, step } from './curves.js';
import { buckle, jewel, rivets, strap } from './details.js';
import { aim, arm, leaf, spot, trace } from './maps.js';
import { rimProfile, surface, sweep, veinProfile } from './mesh.js';
import { addPlate, leafWidth } from './plate.js';

const TAU = Math.PI * 2;

/* Кольцо вокруг руки на высоте y разметки */
export const ring = (y, tilt = 0) => Array.from({ length: 10 }, (_, i) => [(i / 10) * TAU, y + tilt * Math.sin((i / 10) * TAU)]);

export function buildBracers(to, m) {
  for (const [k, side] of SIDES) {
    const f = arm(k, side),
      out = 0.75,
      base = y => 0.026 + 0.022 * step(3.7, 3.25, y) + 0.014 * step(4.6, 4.95, y);
    addMesh(
      surface(22, 12, (u, v) => f(u * TAU + out + Math.PI, 3.22 + v * 1.72, base(3.22 + v * 1.72) + noise(u * 8, v * 7) * (m.q ? 0.003 : 0.009)), (u, v) => 0.72 + 0.28 * Math.sin(v * Math.PI)),
      m.coat,
      to,
    );
    for (const y of [3.24, 4.92]) addMesh(sweep(trace(f, ring(y), base(y), 22, true), rimProfile(0.011, 0.011), { closed: true }), m.q > 1 ? m.trim : m.strap, to);
    /* Шнуровка на внутренней стороне */
    for (let i = 0; i < 5; i++)
      for (const s of [-1, 1])
        addMesh(sweep(trace(f, [[out + Math.PI + 0.35 * s, 3.5 + i * 0.26], [out + Math.PI - 0.35 * s, 3.7 + i * 0.26]], 0.036, 5), veinProfile(0.006, 0.006)), m.thread, to);
    for (const y of [3.62, 4.6]) {
      strap(to, f, ring(y, 0.05), 0.02, m, { h: 0.04, closed: true, n: 18 });
      buckle(to, spot(f, out - 1.15, y - 0.05, 0.052), 0.022, 0.026, m.trim);
    }
    if (!m.q) continue;
    /* Листья от запястья к локтю, верхний слой короче */
    const vein = [0, 0, 3, 4][m.rich],
      plate = (y1, w, x, h, v = 0, q = m) =>
        addPlate(to, f, { y0: 4.86, y1, half: leafWidth(w, 0.55, 0.6, 0.7), mid: t => out + x * t, th: 0.014, ridge: 0.026, h, ny: 11 }, q, { rim: 0.0085, vein: v });
    if (m.q > 2) for (const s of [-1, 1]) plate(3.2, 0.62, s * 0.75, 0.044, 0, m.q < 5 ? { ...m, face: m.coat } : m);
    plate(m.q > 3 ? 2.72 : 3.15, 0.85, 0, 0.058, vein);
    if (m.q > 5) plate(3.55, 0.6, 0, 0.088);
    if (m.rich > 1) jewel(to, spot(f, out, 4.45, m.q > 5 ? 0.118 : 0.09), 0.022, 0.034, m);
    else rivets(to, f, [[out, 4.7], [out - 0.4, 4.5], [out + 0.4, 4.5]], m.trim, 0.01, 0.07);
    /* Плавники назад от локтя */
    if (m.q > 6)
      for (let i = 0; i < m.q - 6; i++) {
        const p = f(out + 0.5, 3.55 + i * 0.28, 0.05);
        addPlate(to, leaf(aim(p.toArray(), [side * 0.75, 0.62 - i * 0.12, -0.75], [side * 0.4, 0.6, 0.5]), 2, -0.8), { y0: 0, y1: 0.3 - i * 0.045, half: leafWidth(0.042, 0.3, 0.7, 0.5), th: 0.01, ridge: 0.018, free: true, slim: true }, m, { rim: 0.007 });
      }
  }
}
