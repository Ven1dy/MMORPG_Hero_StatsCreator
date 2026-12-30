/**
 * Полы куртки: кожаные листья поверх длинных тканевых, разрез спереди. Штаны и наколенники.
 */
import { addMesh } from '../../kit/shapes.js';
import { SIDES } from '../rig.js';
import { bell } from './bell.js';
import { noise, pleat, step } from './curves.js';
import { buckle, stitch, strap } from './details.js';
import { leg, spot, torso } from './maps.js';
import { rimProfile, surface, sweep, veinProfile } from './mesh.js';
import { addPlate, leafWidth } from './plate.js';

const TAU = Math.PI * 2;

/* Лист полы: x - угол оси, y1 - острие, w - полуширина, turn - увод оси, h - слой */
function tail(to, m, { x, y1, w, turn = 0, h = 0, face, waves = 3, deep = 0.02, bare }) {
  const y0 = 2.06,
    half = leafWidth(w, 0.5, 0.62, 0.35),
    rag = t => (m.q ? 0 : 0.16 * noise(t * 17 + x * 5, x) * step(0.3, 0.7, t)),
    wave = (s, t) => (pleat((s * waves + t * 0.8 + x) * 1.57) - 0.55) * deep * step(0.05, 0.55, t),
    map = (s, t, k = 0) => bell(x + turn * t + s * half(t) * (1 + rag(t + s)), y0 + (y1 - y0) * t, h + wave(s, t) + 0.03 * t * t + k);
  addMesh(surface(12, 14, (u, v) => map(u * 2 - 1, v), (u, v) => 0.9 + wave(u * 2 - 1, v) * 16 - 0.35 * step(0.25, 0, v)), face, to);
  const edge = [];
  for (let i = 0; i <= 13; i++) edge.push(spot(map, -0.99, i / 13 - 0.0005));
  for (let i = 12; i >= 0; i--) edge.push(spot(map, 0.99, i / 13));
  if (m.q || !bare) addMesh(sweep(edge, rimProfile(0.0095, 0.009, 5)), bare || m.q < 2 ? m.strap : m.trim, to);
  if (bare) return;
  if (m.rich < 2) for (const s of [-0.84, 0.84]) stitch(to, map, [0.1, 0.35, 0.6, 0.85].map(t => [s, t]), m.thread, 0.006, m.q ? 0.022 : 0.034);
  if (m.rich > 1) {
    /* Тиснение: стебель и пары жилок */
    const line = pts => pts.map(([s, t]) => spot(map, s, t, 0.003));
    addMesh(sweep(line(Array.from({ length: 8 }, (_, i) => [0, 0.2 + i * 0.1])), veinProfile(0.007, 0.006), { size: t => 1.2 - t * 0.8 }), m.trim, to);
    for (let i = 0; i < 4; i++)
      for (const s of [-1, 1])
        addMesh(sweep(line([0, 0.18, 0.36, 0.54, 0.72].map(q => [s * q, 0.3 + i * 0.13 + q * q * 0.2])), veinProfile(0.005, 0.005), { size: t => 1.2 - t * 0.8 }), m.trim, to);
  }
}

export function buildSkirt(to, m) {
  const long = m.q === 0 ? 0.16 : m.q > 6 ? -0.06 - (m.q - 6) * 0.025 : 0;
  for (const s of [-1, 1]) {
    for (const [x, y1, w, turn] of [[1.12, 1.06, 0.42, 0.08], [2.02, 0.98, 0.46, 0.02], [2.82, 0.92, 0.4, 0.0]])
      tail(to, m, { x: s * x, y1: y1 + long + (s > 0 ? 0 : 0.03), w, turn: s * turn, face: m.cloth, waves: 4, deep: 0.034, h: 0.008, bare: m.q < 4 });
    for (const [x, y1, w, turn] of [[0.66, 1.3, 0.4, 0.22], [1.55, 1.2, 0.5, 0.03], [2.5, 1.16, 0.48, 0.02]])
      tail(to, m, { x: s * x, y1: y1 + long * 0.7, w, turn: s * turn, face: m.coat, waves: 1.6, deep: 0.016, h: 0.035 });
  }
  /* Узкий лист по центру закрывает разрез */
  tail(to, m, { x: 0, y1: 1.34 + long, w: 0.27, face: m.coat, waves: 1.2, deep: 0.012, h: 0.022 });
  if (m.q > 4)
    for (const s of [-1, 1])
      addPlate(to, bell, { y0: 2.02, y1: 1.56 + long * 0.5, half: leafWidth(0.24, 0.45, 0.6, 0.6), mid: t => s * (0.55 + 0.2 * t), th: 0.013, ridge: 0.022, h: 0.07 }, m, { rim: 0.008, vein: 3 });
}

export function buildTrousers(to, m) {
  addMesh(surface(30, 3, (u, v) => torso(u * TAU, 1.7 + v * 0.36, 0.022), () => 0.45), m.hide, to);
  for (const [k, side] of SIDES) {
    const f = leg(k, side),
      fold = (a, y) =>
        (pleat(y * 6.5 + Math.sin(a * side + 1) * 0.9 + noise(a * 1.3 + side, y * 2.4) * 0.8) - 0.55) * 0.024 * (0.3 + step(1.2, 1.8, y)) + noise(a * 2, y * 5) * 0.006,
      at = v => 0.05 + v * 2.9;
    addMesh(surface(20, 26, (u, v) => f(u * TAU + Math.PI, at(v), 0.02 + fold(u * TAU + Math.PI, at(v))), (u, v) => 0.85 + fold(u * TAU + Math.PI, at(v)) * 15 - 0.4 * step(0.35, 0.05, v)), m.hide, to);
    strap(to, f, Array.from({ length: 10 }, (_, i) => [(i / 10) * TAU, 1.42 + 0.05 * Math.sin((i / 10) * TAU)]), 0.024, m, { h: 0.05, closed: true, n: 20 });
    buckle(to, spot(f, 0.5, 1.44, 0.064), 0.026, 0.032, m.trim);
    /* Наколенник: лист острием вверх, под ним два крыла */
    const face = m.q > 1 ? m : { ...m, face: m.coat, trim: m.strap };
    for (const s of [-1, 1]) if (m.q > 2) addPlate(to, f, { y0: 2.3, y1: 1.72, half: leafWidth(0.42, 0.5, 0.5), mid: t => s * (0.35 + 0.6 * t), th: 0.013, ridge: 0.02, h: 0.055 }, face, { rim: 0.007 });
    addPlate(to, f, { y0: 2.36, y1: 1.6, half: leafWidth(0.62, 0.45, 0.45, 0.7), mid: () => 0.05, th: 0.015, ridge: 0.034, h: 0.068 }, face, { rim: 0.009, vein: m.rich > 1 ? 3 : 0 });
  }
}
