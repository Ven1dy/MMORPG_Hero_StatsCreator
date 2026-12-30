/**
 * Епитрахиль: лента вокруг шеи, сходится на груди и спускается до голеней. По центру руны.
 */
import { torso } from './form.js';
import { jewel } from './gems.js';
import { cord } from './metal.js';
import { mix, step } from './numbers.js';
import { laceBand, runeCell } from './ornament.js';
import { sheet } from './weave.js';

/* Перед мантии на высоте y при смещении x */
export function front(x, y) {
  const [w, d] = torso(Math.max(2.1, y)),
    k = Math.min(0.95, Math.abs(x) / w),
    on = d * Math.sqrt(1 - k * k) + mix(0.035, 0.075, step(2.4, 2.1, y));
  /* ниже пояса лента висит почти отвесно, а не лежит на конусе подола */
  return mix(on, 0.395 + 0.07 * (2 - y) - 0.3 * x * x, step(2.16, 1.95, y));
}

export function addStole(F) {
  const { q, rich } = F.mats;
  if (!q) return;
  const top = 2.74,
    low = [0, 0.95, 0.85, 0.78, 0.66, 0.6, 0.54, 0.44, 0.4, 0.34, 0.3][q],
    half = y => mix(0.085, 0.085 + 0.012 * Math.min(6, q), step(2.0, 0.6, y)),
    tip = rich > 1 ? 0.13 : 0.07,
    wave = y => 0.014 * Math.sin(y * 5.2) * step(2, 1, y);
  const at = (s, v, k = 0) => {
    const x = s * 2 - 1,
      y = mix(top, low - tip * (1 - Math.abs(x)), v),
      w = half(y) * x;
    return [w + wave(y), y, front(w, y) + k - 0.012 * x * x];
  };
  const shade = (u, v, p) =>
    mix(0.72, 1.1, step(1, 0.4, Math.abs(u * 2 - 1))) * mix(0.6, 1, step(2.0, 1.75, p.y) + step(2.1, 2.3, p.y));
  F.add('lining', sheet(at, { nu: 8, nv: 32, thick: 0.014, shade, out: 'axis' }));
  collar(F, at, half(top));
  const edge = [];
  for (let i = 0; i <= 40; i += 2) edge.push(at(0, i / 40, 0.002));
  for (let i = 1; i < 8; i++) edge.push(at(i / 8, 1, 0.002));
  for (let i = 40; i >= 0; i -= 2) edge.push(at(1, i / 40, 0.002));
  F.add('trim', cord(edge, 0.011, { n: 110, seg: 5 }));
  if (rich > 1) for (const e of [0, 1]) laceBand(F, (u, v) => at(e ? 1 - 0.3 * v : 0.3 * v, u), 36);
  if (q > 1) runes(F, at, top, low);
  if (rich > 1) jewel(F, at(0.5, 0.965, 0.012), [0, 0.1, 1], 0.03, { tall: 1.5, sides: 6 });
  fringe(F, at, q);
}

function runes(F, at, top, low) {
  const h = 0.115,
    count = Math.floor((top - low - 0.2) / h);
  for (let i = 1; i < count; i++) {
    const v = i / count;
    if (v > 0.24 && v < 0.36) continue;
    runeCell(F, (s, t) => at(0.5 + (s - 0.5) * 0.44, v - (t - 0.5) * 0.043, 0.012), i * 7);
  }
}

/* Кисти на нижнем крае */
function fringe(F, at, q) {
  const n = q > 3 ? 9 : 6;
  for (let i = 0; i < n; i++) {
    const p = at((i + 0.5) / n, 1),
      l = q > 3 ? 0.085 : 0.055;
    F.add(
      'trim',
      cord(
        [p, [p[0], p[1] - l * 0.5, p[2] + 0.004], [p[0] * 1.02, p[1] - l, p[2]]],
        t => mix(0.007, 0.012, t) * (t > 0.95 ? 0.2 : 1),
        {
          n: 6,
          seg: 5,
        },
      ),
      0.8,
    );
  }
}

/* Две ветви от груди вокруг шеи */
function collar(F, at, w) {
  const start = at(0.5, 0);
  for (const s of [-1, 1]) {
    const mid = t => {
      const a = mix(0, 1, t),
        y = mix(start[1] - 0.05, 3.05, step(0, 1, a));
      return [s * mix(0.045, 0.2, Math.pow(a, 0.8)), y];
    };
    const f = (u, v) => {
      const [x, y] = mid(v),
        o = (u - 0.5) * w * 1.3,
        X = x + s * o,
        Y = y - o * 0.35;
      return [X, Y, front(X, Math.min(2.9, Y)) + 0.006 - Math.max(0, Y - 2.88) * 0.9];
    };
    F.add('lining', sheet(f, { nu: 6, nv: 12, thick: 0.012, out: 'axis' }));
    for (const e of [0, 1])
      F.add(
        'trim',
        cord(
          Array.from({ length: 12 }, (_, i) => f(e, i / 11)),
          0.009,
          { n: 22, seg: 5 },
        ),
      );
  }
}
