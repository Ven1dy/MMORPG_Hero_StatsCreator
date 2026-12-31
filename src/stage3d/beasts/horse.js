/**
 * Боевой конь: гнедая шерсть, черные ноги, грива и хвост.
 */
import { T } from '../kit/three.js';
import { makeBag, paint } from './mount-bag.js';
import { ramp } from './mount-forms.js';
import { hoof } from './mount-hoof.js';
import { CREST, HORSE, headPlace, horseSkin } from './mount-horse-body.js';
import { dress } from './mount-dress.js';
import { ears, eyes, muzzleOf } from './mount-horse-head.js';
import { feather, forelock, mane, tail } from './mount-mane.js';
import { finish } from './mount-material.js';

const [BAY, TOP, WARM, BLACK, BLAZE] = ['#4a200e', '#2c1208', '#6b3417', '#0d0908', '#cfc4b6'].map(c => new T.Color(c)),
  HAIR = { root: '#0c0807', tip: '#2a1d17' };

function coat([x, y, z], c, { n }) {
  const m = muzzleOf(HORSE.head, [x, y, z]),
    leg = z > 0.98 && x > 0.05 && y < 1.3 ? ramp(1.1, 0.98, y) : ramp(1.0, 0.72, y);
  c.copy(BAY)
    .lerp(TOP, ramp(0.2, 1, n[1]) * 0.7)
    .lerp(WARM, ramp(0.1, -0.7, n[1]) * 0.55 * (1 - leg))
    .lerp(BLACK, leg * 0.93);
  if (z > 1.2 && y > 2.1) {
    c.lerp(BLACK, m.muzzle * 0.8);
    if (m.y > 0.03 && m.z > 0.08) c.lerp(BLAZE, ramp(0.05, 0.016, Math.abs(x) - 0.012 * Math.sin(m.z * 9)) * ramp(0.86, 0.7, m.z));
    if (m.nostril) c.multiplyScalar(0.12);
  }
  return { r: 0.72 };
}

export function* horse(g, k) {
  const bag = makeBag(),
    s = yield* horseSkin('horse', coat),
    HOOF = paint('#1b1512', 0.35);
  bag.skin(s.skin);
  for (const l of HORSE.legs) {
    hoof(bag, HOOF, l.foot, l.a, l.w * 1.1);
    feather(bag, l.j[2], l.foot, HAIR);
  }
  yield;
  const q = dress(bag, s.f, k, { at: HORSE.head, crest: CREST });
  yield;
  eyes(bag, HORSE.head, { glow: k.g > 2 && q.lit });
  ears(bag, HORSE.head, '#4a2110', '#0c0807');
  mane(bag, s.f, CREST, { ...HAIR, n: 38 });
  forelock(bag, headPlace, HAIR);
  tail(bag, HORSE.tail, HAIR);
  finish(g, bag);
}
