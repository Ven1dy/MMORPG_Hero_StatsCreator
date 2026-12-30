/**
 * Поножи воина: набедренник, щит колена с гербом, голень с ребром и накладками.
 */
import { clamp, lerp } from '../../../core/math.js';
import { vec3 } from '../../kit/math.js';
import { T } from '../../kit/three.js';
import { LIMB, RIG, SIDES } from '../rig.js';
import { blade, horn, leaf } from './blades.js';
import { eagle, lionAt, star } from './emblems.js';
import { over, place } from './strip.js';
import { arch, limb, limbFrame } from './surfaces.js';
import { dent } from './wear.js';

const bell = (v, m, w) => Math.exp(-(((v - m) / w) ** 2)),
  thigh = k => lerp(LIMB.hip, LIMB.knee, clamp(k, 0, 1)) + 0.01 * Math.sin(k * 3),
  /* Икра сзади полнее, щиколотка узкая */
  shin = (k, deg = 0) => lerp(LIMB.knee, LIMB.ankle, clamp(k * 1.05, 0, 1)) + 0.034 * bell(k, 0.36, 0.26) * (0.45 + 0.55 * Math.max(0, -Math.cos((deg * Math.PI) / 180)));

export function buildLegs(bag, { q, rich }) {
  for (const [side, x] of SIDES) {
    const { hip, knee, ankle } = RIG,
      worn = q === 0 ? dent(1 + x, 0.016) : () => 0,
      metal = rich ? 'trim' : 'plate',
      o = { q, rich, worn, metal, x };
    bag.plate(limb(hip[side], knee[side], { half: 180, range: () => [0.05, 1.12], rad: k => thigh(k) + 0.012 }), { mat: rich === 3 ? 'strap' : 'mail', loop: 1, nu: 18, nv: 7, thick: 0.004 });
    const cuisse = limb(hip[side], knee[side], {
      mid: x * 24,
      half: t => 124 - 14 * t,
      range: s => [0.4, 0.8 - 0.07 * s * s],
      rad: (k, d, s, t) => thigh(k) + 0.024 + 0.012 * clamp(t * 6 - 5, 0, 1),
    });
    bag.plate(cuisse, { nu: 20, nv: 9, creaseS: [0], lift: (s, t) => 0.016 * Math.max(0, 1 - Math.abs(s) * 5) + worn(s, t), rim: { on: 'rbl', w: 0.012, h: 0.011, mat: metal } });
    greave(bag, knee[side], ankle[side], o);
    kneeShield(bag, side, o);
  }
}

/* Голень: труба с икрой, спереди ребро, сверху накладки клином или малый орел */
function greave(bag, a, b, { q, rich, worn, metal, x }) {
  const at = limb(a, b, {
    half: 180,
    range: s => [0.08, 0.97 - 0.05 * Math.max(0, 1 - Math.abs(s) * 5)],
    rad: (k, d, s, t) => shin(k, d) + 0.02 + 0.012 * (1 - t) ** 5 + 0.008 * clamp(t * 7 - 6, 0, 1),
  });
  bag.plate(at, { loop: 1, nu: 30, nv: 14, creaseS: [0], lift: (s, t) => 0.024 * Math.max(0, 1 - Math.abs(s) * 5) + worn(s, t), rim: { on: 't', w: 0.012, h: 0.011, mat: metal } });
  bag.rim(at, { on: 'b', w: 0.012, h: 0.011, mat: metal });
  if (q === 7 || q === 8)
    for (let i = 2; i >= 0; i--) {
      const low = s => 0.3 + i * 0.16 + 0.12 * (1 - Math.abs(s) * 2.4),
        v = over(at, [-0.42, 0.42], [s => Math.max(0.02, low(s) - 0.24), low], (s, t) => 0.004 + 0.016 * t + (2 - i) * 0.004);
      bag.plate(v, { nu: 12, nv: 4, thick: 0.012, creaseS: [0], rim: { on: 'b', w: 0.012, h: 0.012 } });
    }
  else if (rich) {
    /* Кант вдоль голени от колена к щиколотке по обе стороны ребра */
    for (const v of [-1, 1]) bag.line(at, Array.from({ length: 9 }, (_, i) => [v * (0.36 - 0.2 * Math.sin((i / 8) * 1.57)), 0.03 + i * 0.105]), { w: 0.009, h: 0.009 });
    if (rich > 1) eagle(bag, at, 0, 0.36, 0.42, { small: true, up: 0.002 });
  }
  for (const v of [0.3, 0.68]) {
    const run = Array.from({ length: 9 }, (_, i) => [x * (0.56 + i * 0.05), v]);
    bag.line(at, run, { mat: 'strap', w: 0.018, h: 0.008 });
    bag.rivets(at, [run[1]], 0.014, 'trim');
  }
  if (q > 7) fins(bag, a, b, x, q);
}

/* Щит колена: пятиугольник острием вверх и вниз, выше сустава, чтобы голень казалась длиннее */
function kneeShield(bag, side, { q, rich, worn, metal, x }) {
  const up = limbFrame(RIG.hip[side], RIG.knee[side]),
    lo = limbFrame(RIG.knee[side], RIG.ankle[side]),
    f = vec3(x * 0.14, 0, 1).normalize(),
    on = (g, k, r) => g.A.clone().addScaledVector(g.d, k).addScaledVector(f, r).toArray(),
    big = 1 + rich * 0.04,
    cop = (r, w, t0, t1, form, flatten = 0.15) =>
      arch([on(up, t0, 0.152 + r), on(up, (t0 + 1) / 2, 0.178 + r), on(up, 0.985, 0.19 + r), on(lo, t1 * 0.5, 0.176 + r), on(lo, t1, 0.15 + r)], {
        side: [1, 0, -x * 0.14],
        flip: true,
        down: f.clone().negate(),
        half: t => form(t) * w,
        sag: t => flatten * (form(t) / 0.15) ** 0.7,
        box: 0.9,
      }),
    band = () => 0.142,
    /* Плечи щита на трети высоты, ниже сходится к острию */
    shield = t => 0.004 + 0.15 * Math.min(1, 0.1 + t * 3.2, (1 - t) * 1.7);
  bag.plate(cop(-0.022, 1, 0.72, 0.17, band), { nu: 12, nv: 9, creaseS: [0], lift: worn, rim: { on: 'tb', w: 0.01, h: 0.009, mat: metal } });
  const at = cop(0.012, big, 0.71, 0.24, shield, 0.075);
  bag.plate(at, {
    nu: 16,
    nv: 14,
    creaseS: [0],
    lift: (s, t) => 0.018 * Math.max(0, 1 - Math.abs(s) * 2) + 0.012 * clamp(Math.abs(s) * 5 - 4, 0, 1) + worn(s, t),
    rim: { on: 'rl', w: 0.016, h: 0.014, mat: metal },
  });
  const m = place(at, 0, 0.42, { lift: -0.004 });
  if (q === 7 || q === 8) star(bag, m, 0.115, 0.27);
  else if (rich > 1) lionAt(bag, m, 0.112);
  else bag.rivets(at, [[0, 0.42], [-0.7, 0.35], [0.7, 0.35]], 0.015, 'trim');
  if (q !== 7) return;
  for (const v of [-1, 1]) {
    const p = place(at, v * 0.86, 0.3),
      o = new T.Vector3().setFromMatrixPosition(p),
      d = vec3(v * 0.1, 0.13, 0.03);
    bag.add('trim', horn([o.toArray(), o.clone().addScaledVector(d, 0.5).add(vec3(v * 0.02)).toArray(), o.clone().add(d).toArray()], 0.026, { n: 12, seg: 7, rings: 4 }));
  }
}

/* Плавники по наружной стороне голени */
function fins(bag, a, b, x, q) {
  const f = limbFrame(a, b);
  for (let i = 0; i < 3; i++) {
    const o = f.A.clone().addScaledVector(f.d, 0.5 - i * 0.12).add(vec3(x * 0.13, 0, -0.03)),
      l = 0.22 + i * 0.03,
      e = o.clone().add(vec3(x * 0.1, l, -0.09));
    bag.add(q === 8 ? 'crystal' : 'trim', blade([o, o.clone().lerp(e, 0.5).add(vec3(-x * 0.012, 0, 0.02)), e].map(p => p.toArray()), [x * 0.2, 0, 1], leaf(0.032, 0.5), 0.011, 8));
  }
}
