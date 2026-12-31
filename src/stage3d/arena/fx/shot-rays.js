/**
 * Мгновенные заклинания: молния и луч света. Стоят между посохом и целью от выстрела до гашения.
 */
import { T } from '../../kit/three.js';
import { targetOf } from './kinds.js';
import { C } from './palette.js';
import { SHAPE } from './shapes.js';
import { chance, phase, pulse } from './timing.js';

/* Сколько секунд луч и молния видны после попадания */
export const RAY_AFTER = 0.26;

const a = new T.Vector3(),
  b = new T.Vector3();

/* Концы: оружие и грудь врага. Промах уходит в пол за спиной врага */
function ends(w, s) {
  const f = w.act[s.i],
    e = w.act[targetOf(s)];
  a.copy(f.tip);
  if (s.k === 'miss') b.set(e.chest.x + f.dir * 1.3, 0.05, e.chest.z + 0.8);
  else b.set(e.chest.x - f.dir * 0.12, e.chest.y, e.chest.z + 0.15);
}

/* Ломаная из n отрезков между p и q: seed меняет форму, wide - размах */
function zigzag(w, seed, x0, y0, z0, x1, y1, z1, n, wide, thick, c, light) {
  let [x, y, z] = [x0, y0, z0];
  for (let i = 1; i <= n; i++) {
    const k = i / n,
      r = i < n ? wide : 0,
      nx = x0 + (x1 - x0) * k + (chance(seed, i) - 0.5) * r * 0.5,
      ny = y0 + (y1 - y0) * k + (chance(seed, i + 40) - 0.5) * r,
      nz = z0 + (z1 - z0) * k + (chance(seed, i + 80) - 0.5) * r;
    w.sprites.line(SHAPE.beam, x, y, z, nx, ny, nz, thick, c, light, chance(seed, i + 9));
    w.sprites.line(SHAPE.glow, x, y, z, nx, ny, nz, thick * 5, c, light * 0.22);
    [x, y, z] = [nx, ny, nz];
  }
}

/* Молния: форма меняется 24 раза в секунду боя, в спокойном режиме стоит */
export function drawLightning(w, s, k, seed) {
  const age = w.time - s.t,
    light = w.time < s.t ? 1 : pulse(phase(age, -0.05, RAY_AFTER), 0.15),
    c = w.act[s.i].weapon,
    big = s.x === 'big' ? 1.5 : 1,
    f = seed + (w.calm ? 0 : Math.floor(w.time * 24) * 0.37);
  if (w.time < s.from || age > RAY_AFTER) return;
  ends(w, s);
  const reach = phase(w.time, s.from, s.from + 0.07);
  b.lerpVectors(a, b, reach);
  zigzag(w, f, a.x, a.y, a.z, b.x, b.y, b.z, 9, 0.75, 0.13 * big, c, 1.5 * light);
  zigzag(w, f + 5, a.x, a.y, a.z, b.x, b.y, b.z, 7, 1.15, 0.06 * big, c, 0.8 * light);
  const m = 0.35 + chance(f, 3) * 0.4,
    [x, y] = [a.x + (b.x - a.x) * m, a.y + (b.y - a.y) * m];
  zigzag(w, f + 9, x, y, a.z, x + (b.x - a.x) * 0.24, y - 0.9 - chance(f, 4), a.z + 0.5, 4, 0.35, 0.05, c, 0.7 * light);
  w.sprites.face(SHAPE.flare, a.x, a.y, a.z, 1.5, 1.5, c, 0.9 * light, 1);
  if (reach < 1 || s.k === 'miss') return;
  /* Разряды по телу врага */
  const e = w.act[targetOf(s)];
  for (let i = 0; i < 4; i++) {
    const at = 0.7 + i * 0.75,
      turn = chance(f, i + 20) - 0.5;
    zigzag(w, f + i, e.x - 0.5, at, 0.55, e.x + 0.5, at + turn, 0.6, 3, 0.45, 0.04, c, 0.8 * light);
  }
}

/* Луч света: ровный широкий луч и столб света над врагом */
export function drawBeam(w, s, k, seed) {
  const age = w.time - s.t;
  if (w.time < s.from || age > RAY_AFTER) return;
  const light = Math.min(phase(w.time, s.from, s.from + 0.08), 1 - phase(age, 0.04, RAY_AFTER)),
    c = w.act[s.i].weapon,
    e = w.act[targetOf(s)],
    big = s.x === 'big' ? 1.5 : 1,
    { sprites } = w;
  ends(w, s);
  sprites.line(SHAPE.beam, a.x, a.y, a.z, b.x, b.y, b.z, 0.62 * light * big, c, 0.55 * light, 0.2);
  sprites.line(SHAPE.beam, a.x, a.y, a.z, b.x, b.y, b.z, 0.2 * light * big, C.white, 0.8 * light, 0.6);
  sprites.face(SHAPE.flare, a.x, a.y, a.z, 1.7, 1.7, c, 1.1 * light, 1);
  sprites.face(SHAPE.glow, a.x, a.y, a.z, 1.1, 1.1, c, 0.8 * light);
  if (s.k === 'miss') return;
  const fall = phase(w.time, s.t - 0.05, s.t + 0.05),
    after = 1 - phase(age, 0.08, RAY_AFTER);
  sprites.line(SHAPE.beam, e.x, 6.5, -0.2, e.x, 6.5 - 6.4 * fall, -0.2, 1.5, c, 0.3 * after * fall, 0.8);
  sprites.floor(SHAPE.ring, e.x, 0.04, 0, 1.3, c, 0.8 * after * fall, 0.08);
  for (let j = 0; j < 8; j++) {
    const n = chance(seed, j);
    sprites.face(SHAPE.flare, e.x + (n - 0.5) * 1.5, 0.4 + chance(seed, j + 9) * 3 + age * 1.6, 0.6, 0.4, 0.4, c, 0.9 * after * fall);
  }
}
