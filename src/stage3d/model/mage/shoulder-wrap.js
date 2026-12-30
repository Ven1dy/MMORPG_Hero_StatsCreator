/**
 * Накидка из ткани на плече для качества 0 и 1.
 */
import { onArm, ragged } from './form.js';
import { cord } from './metal.js';
import { mix } from './numbers.js';
import { sheet } from './weave.js';

/* Качество 0 и 1: накидка из ткани на плече */
export function wrap(F, at, q, s) {
  const f = (u, v) => {
    const a = u * Math.PI * 2,
      long = q ? 0.05 + 0.02 * Math.cos(a) : 0.02 + 0.1 * ragged(a, s),
      p = onArm(at, mix(0.02, 0.17 + long, v), a, 0.18 + 0.05 * v + 0.014 * Math.sin(a * 7 + s) * v);
    return [p.x, p.y, p.z];
  };
  F.add(
    'leather',
    sheet(f, {
      nu: 40,
      nv: 8,
      closed: true,
      thick: 0.014,
      shade: (u, v) => mix(0.5, 1.05, v) * (0.86 + 0.2 * Math.sin(u * 44 + s)),
    }),
  );
  if (q)
    F.add(
      'trim',
      cord(
        Array.from({ length: 30 }, (_, i) => f(i / 30, 1)),
        0.009,
        { closed: true, n: 50, seg: 5 },
      ),
    );
}
