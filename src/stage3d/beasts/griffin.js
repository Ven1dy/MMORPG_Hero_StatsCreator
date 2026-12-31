/**
 * Грифон: голова, грудь, крылья и передние лапы орла, тело и хвост льва.
 */
import { T } from '../kit/three.js';
import { champron, peytral } from './mount-armor.js';
import { lockShape, makeBag, paint, paintsOf, strand } from './mount-bag.js';
import { mix, placeOf, ramp } from './mount-forms.js';
import { GRIFFIN, griffinSkin } from './mount-griffin-body.js';
import { eyes } from './mount-horse-head.js';
import { dice, tones } from './mount-mane.js';
import { finish } from './mount-material.js';
import { plumage } from './mount-plumage.js';
import { breastStrap, headRay, saddle } from './mount-tack.js';
import { lionClaws, talons } from './mount-talons.js';
import { wing } from './mount-wing.js';

const [GOLD, BACK, BELLY, CREAM, BROWN, BEAK, SKIN] = ['#80501f', '#54300f', '#a37a48', '#b8ab94', '#40240f', '#d08a18', '#b07416'].map(c => new T.Color(c)),
  WINGS = {
    arm: [[0.28, 1.84, 0.5], [0.68, 2.22, 0.18], [1.06, 2.54, 0.32], [1.36, 2.8, 0.14], [1.52, 2.9, -0.1]],
    fan: [[0, [0.1, -0.5, -1]], [0.3, [0.2, -0.4, -1]], [0.55, [0.36, -0.12, -1]], [0.78, [0.62, 0.22, -0.95]], [1, [0.9, 0.55, -0.6]]],
  };

function coat([x, y, z], c, { n }) {
  const { c: h, a } = GRIFFIN.head,
    Y = (y - h[1]) * Math.cos(a) + (z - h[2]) * Math.sin(a),
    Z = (z - h[2]) * Math.cos(a) - (y - h[1]) * Math.sin(a);
  if (y > 2.42) {
    if (Z > 0.215 && Y < 0.09) {
      c.copy(BEAK).lerp(BROWN, ramp(0.47, 0.58, Z) * 0.85).multiplyScalar(0.8 + ramp(-0.1, 0.06, Y) * 0.35);
      return { r: 0.28 };
    }
    c.copy(CREAM).lerp(BROWN, ramp(0.085, 0.045, Math.hypot((Math.abs(x) - 0.15) * 0.7, Y - 0.03, Z - 0.17)) * 0.8);
    return { r: 0.7 };
  }
  /* чешуя на передних лапах */
  if (y < 0.84 && z > 0.2) {
    c.copy(SKIN).multiplyScalar(0.72 + 0.3 * Math.sin(y * 95) ** 2);
    return { r: 0.45 };
  }
  c.copy(GOLD)
    .lerp(BACK, ramp(0.3, 1, n[1]) * 0.7)
    .lerp(BELLY, ramp(-0.2, -0.9, n[1]) * 0.7)
    .lerp(BROWN, ramp(0.05, 0.4, z) * 0.75)
    .lerp(CREAM, ramp(2.02, 2.3, y) * 0.8);
  return { r: 0.74 };
}

/* Львиный хвост изогнут вверх, на конце кисть */
function lionTail(bag, [x, y, z]) {
  const line = [[x, y, z + 0.12], [x, y - 0.12, z - 0.22], [x + 0.03, y - 0.5, z - 0.4], [x + 0.08, y - 0.62, z - 0.72], [x + 0.1, y - 0.3, z - 0.94], [x + 0.08, y + 0.02, z - 0.92]],
    rnd = dice(4),
    end = line[5];
  strand(bag, line, paint(GOLD, 0.75), t => ({ r: mix(0.062, 0.034, ramp(0, 0.6, t)), k: ramp(0.1, 1, t) * 0.8 }), { n: 16, sides: 6, up: [1, 0.1, 0] });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2,
      c = tones('#1c0f07', '#5a3416', rnd()),
      l = mix(0.26, 0.4, rnd()),
      on = (h, r) => [end[0] + Math.cos(a) * r, end[1] + h, end[2] + Math.sin(a) * r + h * 0.25];
    strand(bag, [on(-0.08, 0.01), on(l * 0.35, 0.075), on(l * 0.7, 0.06), on(l, 0.01)], paint('#fff', 0.6), t => ({ r: 0.03 * lockShape(t), w: 0.042 * lockShape(t), c: c(t), k: 0.8 + t * 0.2 }), { n: 5, up: [Math.cos(a), 0, Math.sin(a)] });
  }
}

export function* griffin(g, k) {
  const bag = makeBag(),
    s = yield* griffinSkin(coat),
    q = paintsOf(k),
    put = placeOf(GRIFFIN.head),
    lit = k.g > 2 && q.lit,
    tint = new T.Color(k.c),
    of = (a, b, t = 0) => [new T.Color(a), new T.Color(b).lerp(tint, k.q < 2 ? 0 : t)];
  bag.skin(s.skin);
  yield;
  plumage(bag, s.f, { line: [[0, 2.6, 0.94], [0, 2.24, 0.8], [0, 1.86, 0.62]], rows: 6, n: 13, tone: (t, c) => c.copy(CREAM).lerp(BROWN, ramp(0.3, 0.75, t)).lerp(GOLD, 0.25 * ramp(0.6, 1, t)) });
  yield;
  saddle(bag, s.f, q, k, { y: 1.46, z0: 0.12, z1: -0.52, drop: 1.6, foot: 0.84, wide: 0.4 });
  breastStrap(bag, s.f, q, { z: 0.3, y0: 1.46, y1: 1.6 });
  if (k.g > 0) peytral(bag, s.f, q, k, { z: 0.45, y0: 1.56, y1: 1.2, w: 0.6 });
  yield;
  GRIFFIN.front.forEach(l => talons(bag, l[3], paint(SKIN, 0.45)));
  GRIFFIN.back.forEach(l => lionClaws(bag, l[3]));
  eyes(bag, GRIFFIN.head, { p: [0.135, 0.026, 0.178], r: 0.031, q: paint('#c87a08', 0.08), glow: lit });
  if (!lit) for (const x of [1, -1]) bag.form(new T.SphereGeometry(0.016, 6, 5), paint('#050302', 0.05), new T.Matrix4().makeTranslation(...put([x * 0.157, 0.026, 0.19])));
  /* перьевые уши */
  for (const x of [1, -1])
    for (const [i, l] of [0.32, 0.24, 0.18].entries())
      strand(bag, [[0.1, 0.1, 0.03], [0.15 + i * 0.02, 0.2, -0.06], [0.17 + i * 0.05, 0.1 + l, -0.2 - i * 0.04]].map(([a, b, c]) => put([a * x, b, c])), paint(i ? CREAM : BROWN, 0.7), t => ({ r: 0.026 * lockShape(t), w: 0.075 * lockShape(t) }), { n: 4, up: [0, 0.4, 1] });
  lionTail(bag, GRIFFIN.tail);
  yield;
  const c = { far: of('#1f1108', '#6b431c', 0.16), mid: of('#3a210e', '#8a5c2a', 0.06), near: of('#54300f', '#a87c42') };
  for (const x of [1, -1]) wing(bag, x, WINGS, c, { lit: k.g > 1 && q.lit, size: 1.02 });
  if (k.g > 0) champron(bag, s.f, headRay(GRIFFIN.head, -0.03), q, k, { z0: 0.0, z1: 0.24, gemAt: 0.1, spikeLength: 0.2 });
  finish(g, bag, { neck: [1.8, 0.55, 1.0, 0.03], wing: [0.3, 1.86, 0.06], chest: [0.014, 0.2, 0.6] });
}
