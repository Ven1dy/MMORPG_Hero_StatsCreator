/**
 * Перья на теле: ряды чешуей внахлест по шее и груди грифона.
 */
import { T } from '../kit/three.js';
import { paint, strand } from './mount-bag.js';
import { mix, ramp } from './mount-forms.js';
import { dice } from './mount-mane.js';
import { cast } from './mount-shell.js';

const petal = t => Math.min(1, 0.4 + t * 2) * Math.sqrt(Math.max(0.001, 1 - ramp(0.55, 1.02, t) ** 1.5));

/* line - ось шеи сверху вниз, rows - рядов, n - перьев в ряду, tone(t, c) - цвет по высоте ряда, l и w - длина и ширина [верх, низ] */
export function plumage(bag, f, { line, rows = 6, n = 12, half = Math.PI, tone, l = [0.17, 0.3], w = [0.07, 0.108], r = 0.62, seed = 9 }) {
  const rnd = dice(seed),
    q = paint('#fff', r),
    c = new T.Color(),
    axis = new T.CatmullRomCurve3(line.map(p => new T.Vector3(...p)));
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < n; i++) {
      const a = mix(-half, half, (i + (j % 2) * 0.5 + (rnd() - 0.5) * 0.25) / n),
        t = j / (rows - 1);
      /* под клювом и у глаз перья не растут */
      if (t < 0.3 && Math.abs(a) < 0.7 - t * 2) continue;
      const
        o = axis.getPoint(t).toArray(),
        d = [Math.sin(a), 0.1 * Math.cos(a), Math.cos(a)],
        L = mix(...l, t) * mix(0.9, 1.15, rnd()),
        W = mix(...w, t) * mix(0.9, 1.1, rnd()),
        k = mix(0.8, 1.12, rnd()),
        at = (y, off) => cast(f, [o[0], o[1] - y, o[2] - y * 0.42], d, off, mix(0.42, 0.75, t)),
        base = tone(t, new T.Color());
      strand(
        bag,
        [at(0, -0.01), at(L * 0.45, 0.022), at(L, 0.034)],
        q,
        s => ({ r: 0.012, w: W * petal(s), c: c.copy(base).multiplyScalar(k * mix(0.55, 1.12, s)) }),
        { n: 3, up: [Math.cos(a), 0, -Math.sin(a)] },
      );
    }
}
