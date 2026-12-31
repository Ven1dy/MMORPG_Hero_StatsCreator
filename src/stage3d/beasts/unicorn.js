/**
 * Единорог: белая шерсть, серебристая грива с отсветом качества, витой рог.
 */
import { T } from '../kit/three.js';
import { facing, makeBag, paint } from './mount-bag.js';
import { dress } from './mount-dress.js';
import { ramp } from './mount-forms.js';
import { hoof } from './mount-hoof.js';
import { twistHorn } from './mount-horn.js';
import { CREST, HORSE, headPlace, horseSkin } from './mount-horse-body.js';
import { ears, eyes, muzzleOf } from './mount-horse-head.js';
import { feather, forelock, mane, tail } from './mount-mane.js';
import { finish } from './mount-material.js';

const [WHITE, SHADE, PINK] = ['#a5a3ae', '#5c5c7e', '#8a666c'].map(c => new T.Color(c)),
  POSE = { ...HORSE, legs: HORSE.legs.map(l => ({ ...l, w: l.w * 0.9 })) };

/* Белая шерсть с сиреневой тенью и розоватой мордой */
export function whiteCoat([x, y, z], c, { n, open }) {
  c.copy(WHITE).lerp(SHADE, 0.55 * ramp(0.2, -0.9, n[1]) + 0.35 * ramp(0.8, 0.2, open));
  if (z > 1.2 && y > 2.1) {
    const m = muzzleOf(HORSE.head, [x, y, z]);
    c.lerp(PINK, m.muzzle * 0.7);
    if (m.nostril) c.multiplyScalar(0.25);
  }
  return { r: 0.66 };
}

export function* unicorn(g, k) {
  const bag = makeBag(),
    s = yield* horseSkin('unicorn', whiteCoat, { pose: POSE }),
    tint = new T.Color(k.c),
    root = new T.Color('#5f6684'),
    tip = new T.Color('#b9bdd2').lerp(tint, k.q < 2 ? 0 : 0.28),
    HAIR = { root, tip, r: 0.36, e: k.g > 2 ? 0.12 : 0 };
  bag.skin(s.skin);
  yield;
  const q = dress(bag, s.f, k, { at: HORSE.head, crest: null, croup: null, face: { z0: 0.3, z1: 0.68, gemAt: 0.36, spikeLength: 0 } });
  yield;
  for (const l of POSE.legs) {
    hoof(bag, k.q > 1 ? { ...q.trim, r: 0.3 } : paint('#6f6a72', 0.4), l.foot, l.a, l.w * 1.12);
    feather(bag, l.j[2], l.foot, { root, tip });
  }
  eyes(bag, HORSE.head, { q: paint('#141c3a', 0.08), glow: k.g > 2 && q.lit });
  ears(bag, HORSE.head, '#9a98a4', '#6e4c54');
  mane(bag, s.f, CREST, { ...HAIR, l: 0.84, w: 0.12, n: 32, seed: 21 });
  forelock(bag, headPlace, { ...HAIR, l: 0.34 });
  tail(bag, HORSE.tail, { ...HAIR, low: 0.36, out: 0.5, n: 22, seed: 5, w: 0.085 });
  /* рог во лбу: перламутр, на высоких ступенях светится */
  const p = headPlace([0, 0.1, 0.16]),
    d = headPlace([0, 1, -0.2]).map((v, i) => v - HORSE.head.c[i]),
    pearl = { ...paint('#e8dcc2', 0.25, 0.25), e: 0.05 };
  twistHorn(bag, k.g > 2 ? { ...pearl, c: tint.clone().lerp(new T.Color('#fff'), 0.45), e: 0.9 } : pearl, p, d, 0.72, 0.054, k.q > 1 ? tint.clone().multiplyScalar(0.6) : new T.Color('#8a7a5c'));
  bag.form(new T.TorusGeometry(0.062, 0.016, 5, 14), q.trim, facing(p, d));
  finish(g, bag);
}
