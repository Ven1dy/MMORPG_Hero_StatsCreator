/**
 * Витой рог единорога.
 */
import { T } from '../kit/three.js';
import { PLAIN, facing } from './mount-bag.js';

/* p - основание, d - направление, l - длина, r - толщина у корня, q - краска, e - цвет борозд */
export function twistHorn(bag, q, p, d, l = 0.8, r = 0.052, groove = q.c) {
  const n = 26,
    sides = 8,
    m = facing(p, d, 1, 'y'),
    from = bag.at(),
    v = new T.Vector3(),
    a = new T.Vector3(),
    c = new T.Color();
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      R = r * (1 - t * 0.95);
    for (let j = 0; j <= sides; j++) {
      const w = (j / sides) * Math.PI * 2 + t * 13,
        k = Math.cos(w * 2 - t * 26),
        x = Math.cos(w),
        z = Math.sin(w),
        s = R * (1 + 0.17 * k);
      v.set(x * s, t * l, z * s).applyMatrix4(m);
      a.set(x, 0.1 + 0.55 * Math.sin(w * 2 - t * 26), z).transformDirection(m);
      c.copy(groove).lerp(q.c, (k + 1) / 2);
      bag.point(v.toArray(), a.toArray(), c, PLAIN, PLAIN, q);
      if (i < n && j < sides) {
        const o = from + i * (sides + 1) + j;
        bag.face(o, o + sides + 1, o + 1, o + 1, o + sides + 1, o + sides + 2);
      }
    }
  }
}
