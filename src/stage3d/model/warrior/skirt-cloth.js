/**
 * Ткань под щитками: кольчужный подол, полы с глубокими складками и рваным краем, полоса с вышивкой спереди.
 */
import { lerp } from '../../../core/math.js';
import { vec3 } from '../../kit/math.js';
import { smoothCurve } from '../../kit/shapes.js';
import { skirt } from './skirt-form.js';
import { flat } from './strip.js';
import { surface } from './surfaces.js';

/* Рваный край: острые зубцы разной длины. seed меняет рисунок */
const teeth = (seed, n) => s => {
  const v = (s * 0.5 + 0.5) * n + seed * 1.7,
    i = Math.floor(v),
    f = v - i,
    r = k => 0.35 + 0.65 * Math.abs(Math.sin(k * 12.9 + seed * 4.1));
  return f < 0.5 ? r(i) * (1 - f * 2) : r(i + 1) * (f * 2 - 1);
};

export function clothSkirt(bag, { q, rich }) {
  const torn = q === 0 ? 0.17 : q > 6 ? 0.13 : 0.045,
    zig = s => 0.05 * Math.abs(((s * 9 + 90) % 1) - 0.5) * 2;
  if (q) bag.plate(skirt(() => -75, () => 75, () => 1.98, s => 1.5 - 0.06 * Math.abs(s) + zig(s), () => -0.012), { mat: 'mail', nu: 44, nv: 6, thick: 0.005 });
  /* Боковые полы: спереди коротко, к боку длинно. Задняя пола до икры */
  for (const x of [-1, 1]) side(bag, x, { q, rich, torn });
  const fold = (s, t) => 0.045 * t * ridge(s * 3.4) + 0.01 * t * Math.sin(s * 31);
  const back = skirt(() => 112, () => 248, () => 2.0, s => 1.16 + 0.06 * s * s, (s, t) => -0.012 + 0.02 * t + fold(s, t), s => torn * teeth(3, 13)(s));
  bag.plate(back, { mat: 'cloth', nu: 48, nv: 9, thick: 0.006, bevel: 0.006 });
  banner(bag, q, rich, torn);
}

/* Профиль складки: широкий гребень и узкая впадина */
const ridge = v => 1 - 2 * Math.abs(Math.cos(v * Math.PI)) ** 0.6;

function side(bag, x, { q, rich, torn }) {
  const cut = teeth(x + 5, 11),
    hem = s => {
      const k = (s * x + 1) / 2;
      return 1.46 - (rich > 1 ? 0.54 : 0.42) * Math.sin(Math.min(1, k * 1.35) * 1.57) + 0.1 * Math.max(0, k - 0.75);
    },
    at = skirt(
      t => (x > 0 ? 30 + t * 4 : -124),
      t => (x > 0 ? 124 : -30 - t * 4),
      () => 2.0,
      hem,
      (s, t) => 0.022 * t + t * (0.036 * ridge(s * 2.7 + 0.3) + 0.008 * Math.sin(s * 27)),
      s => torn * cut(s),
    );
  bag.plate(at, { mat: 'cloth', nu: 44, nv: 10, thick: 0.006, bevel: 0.006 });
  if (!rich || q > 6) return;
  /* Кайма нитью: ровная линия выше зубцов */
  const n = 44;
  for (const [d, w] of [[0.065, 0.011], [0.1, 0.004]])
    bag.line(at, Array.from({ length: n + 1 }, (_, i) => {
      const s = -0.96 + (1.92 * i) / n;
      return [s, 1 - (d + 0.05) / (2 - hem(s))];
    }), { mat: 'thread', w, h: 0.0025, lift: 0.003 });
}

/* Передняя полоса: снизу острием, по краю кайма, в поле вышитый крест и ветви */
function banner(bag, q, rich, torn) {
  const low = rich > 1 ? 1.03 : 1.12,
    cut = teeth(8, 7),
    at = surface(
      (s, t) => {
        const y = lerp(2.0, low + 0.15 * Math.abs(s) ** 1.1, t) + torn * cut(s) * Math.max(0, t * 5 - 4),
          w = 0.118 + 0.022 * Math.sin(t * 2.2);
        return vec3(
          s * w,
          y,
          0.275 + 0.045 * Math.min(1, t * 8) + 0.1 * Math.min(1, t * 1.2) - 0.025 * s * s + t * (0.02 * Math.abs(s) ** 1.5 * Math.cos(s * 9 + 0.6) + 0.012 * Math.sin(t * 7 + s * 1.5)),
        );
      },
      [0, 1.5, 0],
    );
  bag.plate(at, { mat: 'cloth', nu: 20, nv: 20, thick: 0.007, bevel: 0.006 });
  if (!q) return;
  const sew = (pts, w) => bag.line(at, smoothCurve(pts.map(([a, b]) => [a, b, 0])).getPoints(10).map(v => [v.x, v.y]), { mat: 'thread', w, h: 0.003, lift: 0.005 });
  if (rich)
    for (const x of [-1, 1]) {
      sew([[x * 0.84, 0.03], [x * 0.84, 0.5], [x * 0.84, q > 6 ? 0.8 : 0.88]], 0.0085);
      if (q < 7) sew([[x * 0.84, 0.88], [x * 0.4, 0.885], [0, 0.89]], 0.0085);
    }
  /* Крест с расширенными концами */
  const flare = w => k => w * (0.6 + 2.6 * Math.abs(k - 0.5) ** 2),
    on = flat(at, 0, 0.4),
    bar = (a, b, w) => sew([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b].map(v => on(...v)), w);
  bar([0, 0.13], [0, -0.32], flare(0.014));
  bar([-0.075, 0], [0.075, 0], flare(0.014));
  if (rich < 2) return;
  if (q === 7 || q === 8) for (const x of [-1, 1]) for (const y of [-1, 1]) bar([0, 0], [x * 0.05, y * 0.055], k => 0.009 * (1 - k) + 0.001);
  else
    for (const x of [-1, 1])
      for (let i = 0; i < 5; i++)
        sew([[x * (0.14 + i * 0.06), 0.86 - i * 0.055], [x * (0.36 + i * 0.05), 0.82 - i * 0.06], [x * (0.5 + i * 0.03), 0.76 - i * 0.055]], k => 0.013 * Math.sin(0.4 + k * 2.6));
}
