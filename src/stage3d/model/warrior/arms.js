/**
 * Наручи воина: предплечье с ребром, налокотник с крылом.
 */
import { lerp } from '../../../core/math.js';
import { vec3 } from '../../kit/math.js';
import { LIMB, RIG, SIDES } from '../rig.js';
import { blade, horn, leaf } from './blades.js';
import { lionAt, star } from './emblems.js';
import { place } from './strip.js';
import { arch, limb, limbFrame } from './surfaces.js';
import { dent } from './wear.js';

const radius = k => lerp(LIMB.elbow, LIMB.wrist, k) + 0.012 * Math.sin(Math.min(1, k * 1.7) * 3.1);

export function buildBracers(bag, { q, rich }) {
  for (const [side, x] of SIDES) {
    const a = RIG.elbow[side],
      b = RIG.wrist[side],
      worn = q === 0 ? dent(6 + x, 0.012) : () => 0,
      metal = rich ? 'trim' : 'plate';
    bag.plate(limb(a, b, { half: 180, range: () => [-0.12, 1], rad: k => radius(k) + 0.006 }), {
      mat: 'strap',
      loop: 1,
      nu: 16,
      nv: 6,
      thick: 0.004,
    });
    const at = limb(a, b, {
      mid: x * 50,
      half: t => 128 - 18 * t,
      range: s => [0.16 - 0.1 * Math.max(0, 1 - Math.abs(s) * 2.2), 0.86],
      rad: (k, d, s, t) => radius(k) + 0.018 + 0.014 * (1 - t) ** 4,
    });
    bag.plate(at, {
      nu: 20,
      nv: 9,
      thick: 0.014,
      creaseS: [0],
      lift: (s, t) => 0.018 * Math.max(0, 1 - Math.abs(s) * 5) + worn(s, t),
      rim: { w: 0.011, h: 0.009, mat: metal },
    });
    if (!rich) bag.rivets(at, [[-0.8, 0.2], [0.8, 0.2], [-0.8, 0.8], [0.8, 0.8]], 0.01, 'trim');
    if (rich > 1) {
      const m = place(at, 0, 0.42);
      q === 7 || q === 8 ? star(bag, m, 0.075, 0.3) : lionAt(bag, m, 0.058);
    }
    if (q > 7) fins(bag, a, b, x, q);
    elbow(bag, side, x, { q, rich, worn, metal });
  }
}

/* Налокотник: выгнутая чаша снаружи сустава с боковым крылом */
function elbow(bag, side, x, { q, rich, worn, metal }) {
  const up = limbFrame(RIG.shoulder[side], RIG.elbow[side]),
    lo = limbFrame(RIG.elbow[side], RIG.wrist[side]),
    out = vec3(x * 0.8, -0.05, -0.55).normalize(),
    j = vec3(...RIG.elbow[side]),
    on = (f, k, r) => f.A.clone().addScaledVector(f.d, k).addScaledVector(out, r).toArray(),
    wide = 0.092 + rich * 0.008;
  const at = arch([on(up, 0.76, 0.105), on(up, 0.9, 0.135), j.clone().addScaledVector(out, 0.148).toArray(), on(lo, 0.12, 0.132), on(lo, 0.28, 0.1)], {
    side: up.long.clone().cross(out).toArray(),
    half: t => 0.075 + (wide - 0.03) * Math.sin(t * 3.14) ** 2,
    sag: t => 0.09 + 0.04 * Math.sin(t * 3.14),
    turn: 88,
    down: out.clone().negate(),
    flip: vec3(0, -1, 0).cross(up.long.clone().cross(out)).dot(out) > 0,
  });
  bag.plate(at, {
    nu: 14,
    nv: 9,
    creaseS: [0],
    creaseT: [0.5],
    lift: (s, t) => 0.014 * Math.max(0, 1 - Math.abs(s) * 5) + 0.012 * Math.max(0, 1 - Math.abs(t - 0.5) * 6) + 0.018 * Math.max(0, Math.abs(s) * 5 - 4) + worn(s, t),
    rim: { w: 0.011, h: 0.009, mat: metal },
  });
  bag.rivets(at, [[0, 0.5]], 0.02, 'trim');
  if (q === 7 || q === 6) {
    const p = j.clone().addScaledVector(out, 0.15),
      l = q === 7 ? 0.2 : 0.11;
    bag.add('trim', horn([p.toArray(), p.clone().addScaledVector(out, l * 0.5).toArray(), p.clone().addScaledVector(out, l).add(vec3(0, l * 0.35, 0)).toArray()], 0.032, { n: 14, seg: 7, rings: 4 }));
  }
}

/* Клинки-плавники вдоль предплечья назад */
function fins(bag, a, b, x, q) {
  const f = limbFrame(a, b),
    out = vec3(x, -0.1, -0.15).normalize();
  for (let i = 0; i < 3; i++) {
    const o = f.A.clone().addScaledVector(f.d, 0.72 - i * 0.2).addScaledVector(out, 0.1),
      l = (q === 9 ? 0.2 : 0.17) + i * 0.03,
      e = o.clone().addScaledVector(f.long, -l).addScaledVector(out, 0.09);
    bag.add(q === 8 ? 'crystal' : 'trim', blade([o, o.clone().lerp(e, 0.5).addScaledVector(out, -0.012), e].map(p => p.toArray()), [x * 0.3, 0.2, 1], leaf(0.028, 0.5), 0.01, 8));
  }
}
