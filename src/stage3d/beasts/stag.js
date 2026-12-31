/**
 * Лесной олень: бурая шерсть, косматая шея, ветвистые рога.
 */
import { T } from '../kit/three.js';
import { antlers } from './mount-antlers.js';
import { champron, peytral } from './mount-armor.js';
import { lockShape, makeBag, matrixAt, paint, paintsOf, strand } from './mount-bag.js';
import { mix, placeOf, ramp } from './mount-forms.js';
import { hoof } from './mount-hoof.js';
import { ears, eyes } from './mount-horse-head.js';
import { finish } from './mount-material.js';
import { ruff } from './mount-ruff.js';
import { STAG, stagSkin } from './mount-stag-body.js';
import { breastStrap, bridle, saddle } from './mount-tack.js';

const [BROWN, BACK, BELLY, NECK, CREAM, NOSE] = ['#5a3216', '#331a0b', '#8a6a48', '#2e1a0e', '#b09a78', '#0d0908'].map(c => new T.Color(c));

function coat([x, y, z], c, { n }) {
  const { c: h, a } = STAG.head,
    Y = (y - h[1]) * Math.cos(a) + (z - h[2]) * Math.sin(a),
    Z = (z - h[2]) * Math.cos(a) - (y - h[1]) * Math.sin(a);
  c.copy(BROWN).lerp(BACK, ramp(0.35, 1, n[1]) * 0.75);
  if (Z > 0 && y > 2.36) {
    c.lerp(BACK, ramp(0.03, 0.09, Y) * 0.5).lerp(CREAM, ramp(-0.05, -0.12, Y) * 0.7);
    c.lerp(CREAM, ramp(0.075, 0.045, Math.hypot(Math.abs(x) - 0.1, Y - 0.02, Z - 0.17)) * 0.55);
    if (Z > 0.44) c.lerp(CREAM, ramp(0.44, 0.52, Z) * 0.6);
    if (Z > 0.555 && Y > -0.065) c.copy(NOSE);
    return { r: Z > 0.555 ? 0.3 : 0.75 };
  }
  c.lerp(BELLY, ramp(-0.2, -0.9, n[1]) * 0.7 * ramp(0.9, 1.2, y));
  c.lerp(NECK, ramp(1.7, 2.0, y) * ramp(0.3, 0.6, z) * 0.75);
  /* светлое зеркало вокруг хвоста, темные голени */
  c.lerp(CREAM, ramp(0.34, 0.2, Math.hypot(x, (y - 1.6) * 0.8, z + 1.0)) * 0.85);
  c.lerp(BACK, ramp(0.95, 0.5, y) * 0.6);
  return { r: 0.78 };
}

export function* stag(g, k) {
  const bag = makeBag(),
    s = yield* stagSkin(coat),
    q = paintsOf(k),
    put = placeOf(STAG.head),
    lit = k.g > 2 && q.lit;
  bag.skin(s.skin);
  yield;
  saddle(bag, s.f, q, k, { y: 1.5, z0: 0.24, z1: -0.42, drop: 1.6, foot: 0.86, wide: 0.36 });
  breastStrap(bag, s.f, q, { z: 0.3, y0: 1.5, y1: 1.62, w: 0.06 });
  const ray = bridle(bag, s.f, STAG.head, q, { nose: 0.38, brow: 0.1, back: 0.0, bit: 0.48, axis: -0.03, rein: [0.12, 1.86, 0.2] });
  if (k.g > 0) {
    champron(bag, s.f, ray, q, k, { z0: 0.1, z1: 0.3, gemAt: 0.17, spikeLength: 0 });
    peytral(bag, s.f, q, k, { z: 0.4, y0: 1.58, y1: 1.28, w: 0.55 });
  }
  yield;
  for (const l of STAG.legs) hoof(bag, paint('#15100d', 0.35), l.foot, l.a, l.w * 1.05, true);
  eyes(bag, STAG.head, { p: [0.083, 0.02, 0.172], r: 0.03, glow: lit });
  ears(bag, STAG.head, '#4a2a14', '#a08a6c', { p: [0.085, 0.05, 0.0], d: [0.23, 0.07, -0.07], w: 0.062 });
  ruff(bag, s.f, { root: '#1c0f07', tip: '#6b4526' });
  /* короткий хвост торчком */
  const [tx, ty, tz] = STAG.tail;
  for (const x of [-0.03, 0, 0.03])
    strand(bag, [[tx, ty, tz + 0.05], [tx + x, ty + 0.03, tz - 0.06], [tx + x * 2, ty - 0.17, tz - 0.09]], paint(x ? '#8a6a48' : '#331a0b', 0.8), t => ({ r: 0.045 * lockShape(t), w: 0.03 * lockShape(t), k: t * 0.2 }), { n: 5, up: [0, 0.3, 1] });
  /* рога; на средних ступенях с них свисают камни на нитях */
  const bone = paint('#6b5236', 0.55),
    hang = antlers(bag, bone, new T.Color('#d8c8a4'), lit);
  if (k.g > 1)
    hang.forEach((p, i) => {
      const l = i % 2 ? 0.1 : 0.17,
        w = [p[0], p[1] - l, p[2]];
      strand(bag, [p, mix2(p, w), w], q.trim, () => ({ r: 0.006 }), { n: 2, sides: 3, up: [1, 0, 0.1], grain: 0 });
      bag.form(new T.OctahedronGeometry(0.032, 0), q.gem, matrixAt([w[0], w[1] - 0.04, w[2]], [0, 0, 0], [0.8, 1.6, 0.8]));
    });
  if (lit) bag.form(new T.OctahedronGeometry(0.035, 0), q.lit, matrixAt(put([0, 0.15, 0.1])));
  finish(g, bag, { neck: [1.7, 0.5, 1.0, 0.03], chest: [0.014, 0.2, 0.6] });
}

const mix2 = (a, b) => a.map((v, i) => mix(v, b[i], 0.5));
