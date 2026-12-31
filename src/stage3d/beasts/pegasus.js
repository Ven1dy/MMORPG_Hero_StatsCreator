/**
 * Пегас: белый конь с поднятыми крыльями, золотистая грива.
 */
import { T } from '../kit/three.js';
import { makeBag, paint } from './mount-bag.js';
import { dress } from './mount-dress.js';
import { hoof } from './mount-hoof.js';
import { CREST, HORSE, headPlace, horseSkin } from './mount-horse-body.js';
import { ears, eyes } from './mount-horse-head.js';
import { forelock, mane, tail } from './mount-mane.js';
import { finish } from './mount-material.js';
import { RAISED, wing } from './mount-wing.js';
import { whiteCoat } from './unicorn.js';

export function* pegasus(g, k) {
  const bag = makeBag(),
    s = yield* horseSkin('pegasus', whiteCoat),
    tint = new T.Color(k.c),
    HAIR = { root: '#5a3d1c', tip: '#c9a566', r: 0.38 },
    of = (a, b, t = 0) => [new T.Color(a), new T.Color(b).lerp(tint, k.q < 2 ? 0 : t)];
  bag.skin(s.skin);
  yield;
  const q = dress(bag, s.f, k, { at: HORSE.head, crest: null, croup: null, seat: { z0: 0.2, z1: -0.46 } });
  yield;
  for (const l of HORSE.legs) hoof(bag, k.q > 1 ? { ...q.trim, r: 0.32 } : paint('#5e544c', 0.4), l.foot, l.a, l.w * 1.1);
  eyes(bag, HORSE.head, { q: paint('#16243c', 0.08), glow: k.g > 2 && q.lit });
  ears(bag, HORSE.head, '#9a98a4', '#6e4c54');
  mane(bag, s.f, CREST, { ...HAIR, l: 0.6, n: 20, w: 0.125 });
  forelock(bag, headPlace, HAIR);
  tail(bag, HORSE.tail, { ...HAIR, n: 15, w: 0.09, low: 0.5, out: 0.46 });
  yield;
  const c = { far: of('#5e6282', '#b4b2bf', 0.18), mid: of('#6c6f8a', '#b0aebc', 0.1), near: of('#7c7e94', '#aaa8b4') };
  for (const x of [1, -1]) wing(bag, x, RAISED, c, { lit: k.g > 1 && q.lit });
  finish(g, bag, { wing: [0.27, 2.0, 0.055] });
}
