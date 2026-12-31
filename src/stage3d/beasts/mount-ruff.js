/**
 * Косматый воротник: пряди вокруг шеи оленя.
 */
import { lockShape, paint, strand } from './mount-bag.js';
import { mix } from './mount-forms.js';
import { dice, tones } from './mount-mane.js';
import { cast } from './mount-shell.js';

/* line - ось шеи сверху вниз, rows - рядов, n - прядей в ряду, half - охват в радианах от переда шеи */
export function ruff(bag, f, { root, tip, line = [[0, 2.5, 0.92], [0, 1.72, 0.5]], rows = 5, n = 13, half = Math.PI, l = 0.36, w = 0.04, r = 0.7, seed = 31 }) {
  const rnd = dice(seed),
    q = paint('#fff', r);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < n; i++) {
      const a = mix(-half, half, (i + (j % 2) * 0.5 + rnd() * 0.3) / n),
        t = (j + rnd() * 0.5) / rows,
        o = line[0].map((v, m) => mix(v, line[1][m], t)),
        d = [Math.sin(a), -0.25, Math.cos(a)],
        L = l * mix(0.7, 1.15, rnd()) * mix(0.75, 1.15, t),
        c = tones(root, tip, rnd()),
        p = cast(f, o, d, -0.02, 0.8),
        at = (y, off) => cast(f, [o[0], o[1] - y, o[2] - y * 0.35], d, off, 0.8);
      strand(bag, [p, at(L * 0.45, 0.028), at(L, 0.045)], q, k => ({ r: 0.022 * lockShape(k), w: w * lockShape(k), c: c(k) }), { n: 4, up: [Math.cos(a), 0, -Math.sin(a)] });
    }
}
