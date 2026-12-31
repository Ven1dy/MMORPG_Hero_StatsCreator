/**
 * Маховые и рулевые перья питомцев: выгнутая пластина со стержнем, полосами и вырезом у конца. И веер таких перьев.
 */
import { mix, paint, raw } from './pet-mesh.js';

const norm = v => {
  const l = Math.hypot(...v) || 1;
  return v.map(x => x / l);
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/* Перо от точки at вдоль dir. face - куда смотрит лицевая сторона, L - длина, w - полуширина, bend - выгиб назад,
   color(t, s) - цвет: t от корня к концу, s поперек от -1 до 1. rows - дробность вдоль,
   cut - где цвет меняется резко (светящийся кончик) */
export function quill(at, dir, face, L, w, color, { bend = 0.12, rows = 7, notch = 0, cut = 0 } = {}) {
  const d = norm(dir),
    side = norm(cross(d, face)),
    up = cross(side, d),
    pos = [],
    ix = [],
    key = [],
    line = Array.from({ length: rows + 1 }, (_, i) => i / rows);
  if (cut) line.push(cut - 1e-4, cut + 1e-4);
  line.sort((a, b) => a - b).forEach((t, i) => {
    const round = t > 0.72 ? Math.sqrt(Math.max(0, 1 - ((t - 0.72) / 0.285) ** 2)) : 1,
      h = w * (0.35 + 0.65 * Math.min(1, t * 3.2)) * round * (notch && t > 0.55 ? 1 - notch : 1) + 0.001;
    for (const s of [-1, 0, 1]) {
      const a = t * L - Math.abs(s) * h * 0.5,
        b = (s === 0 ? 0.13 : 0) * h - bend * L * t * t;
      pos.push(...at.map((v, q) => v + d[q] * a + side[q] * s * h + up[q] * b));
      key.push([t, s]);
    }
    if (i < line.length - 1)
      for (const q of [0, 1]) {
        const o = i * 3 + q;
        ix.push(o, o + 1, o + 3, o + 1, o + 4, o + 3);
      }
  });
  let n = 0;
  return paint(raw(pos, ix), () => color(...key[n++]), [0.72, 0, 0.5, 0]);
}

/* Веер: n перьев между двумя крайними { at, dir, L, w }. shape(t) - поправка длины */
export function fan(n, a, b, face, color, o = {}) {
  const lerp = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
  return Array.from({ length: n }, (_, i) => {
    const t = n > 1 ? i / (n - 1) : 0,
      layer = (i % 2) * 0.004;
    return quill(
      lerp(a.at, b.at, t).map((v, q) => v + face[q] * layer),
      lerp(norm(a.dir), norm(b.dir), t),
      face,
      (a.L + (b.L - a.L) * t) * (o.shape?.(t) ?? 1),
      a.w + (b.w - a.w) * t,
      color,
      o,
    );
  });
}

/* Полосатое перо: основа, полосы, кончик */
export const barred = (base, bar, tip, n = 4) => (t, s) => {
  const c = mix(base, bar, Math.sin(t * n * 6.283) > 0.25 ? 0.75 : 0);
  return mix(s === 0 ? c.map(v => v * 0.7) : c, tip, (t - 0.84) * 9);
};
