/**
 * Подол мантии: главное полотно с глубокими складками и разрезом, верхний слой с острыми углами, кайма.
 */
import { folds, ragged, round, skirt, slit } from './form.js';
import { cord } from './metal.js';
import { mix, step } from './numbers.js';
import { laceBand, runeCell } from './ornament.js';
import { sheet } from './weave.js';

const TOP = 2.13;

/* Полотно подола. lift - зазор наружу, deep - глубина складок, low(a) - высота края, gap(v) - полуразрез */
function drape({ lift, deep, low, gap, n, seed }) {
  return (u, v) => {
    const g = gap(v),
      a = slit(u, g),
      y = mix(TOP, low(a), v),
      grow = Math.pow(step(TOP + 0.1, 0.35, y), 0.8),
      edge = step(0, 0.05, u) * step(1, 0.95, u),
      f = folds(a, y, { n, seed }),
      r = lift + deep * (0.12 + 0.88 * grow) * (f - 0.35) * (0.25 + 0.75 * edge) + 0.02 * grow;
    return round(a, y, skirt(y), r);
  };
}

/* Темнее во впадинах и под поясом */
const crease = (gap, n, seed, low) => (u, v, p) => {
  const f = folds(slit(u, gap(v)), p.y, { n, seed });
  return mix(0.16, 1.15, Math.pow(f, 0.85)) * mix(0.55, 1, step(TOP, TOP - 0.3, p.y)) * mix(low, 1, step(0, 0.5, p.y));
};

export function addSkirt(F) {
  const { q, rich } = F.mats,
    worn = q === 0,
    n = 12,
    seed = 1.4,
    gap = v => mix(0.12, q > 6 ? 0.66 : 0.52, Math.pow(v, 0.8)),
    low = a => (worn ? 0.1 + 0.42 * Math.pow(Math.max(0, ragged(a, 2)), 1.5) : 0.075 + 0.05 * (1 + Math.cos(a)) * 0.5),
    f = drape({ lift: 0.012, deep: 0.17, low, gap, n, seed });
  F.add('cloth', sheet(f, { nu: 120, nv: 20, shade: crease(gap, n, seed, worn ? 0.5 : 0.8) }));
  if (worn) return;
  border(F, f, { from: q > 3 ? 0.86 : 0.915, nu: 120, n, seed, gap });
  if (rich > 1) coat(F);
}

/* Кайма: темная полоса, шнуры, шитье и руны. from - где начинается по v */
function border(F, f, { from, nu, runes = F.mats.rich > 2, n, seed, gap }) {
  const { q } = F.mats,
    out = (u, v, k = 0.01) => {
      const p = f(u, v),
        l = Math.hypot(p[0], p[2]);
      return [p[0] * (1 + k / l), p[1], p[2] * (1 + k / l)];
    },
    band = (u, v) => out(u, mix(from, 1.004, v), 0.008),
    shade = (u, v, p) => mix(0.35, 1.1, folds(slit(u, gap(1)), p.y, { n, seed }));
  F.add('lining', sheet(band, { nu, nv: 2, shade, raise: 0.006, out: 'axis' }));
  const line = (v, k) => Array.from({ length: nu / 2 + 1 }, (_, i) => out((i * 2) / nu, v, k));
  F.add('trim', cord(line(1, 0.004), 0.012, { n: nu, seg: 4 }));
  if (q > 1) F.add('trim', cord(line(from, 0.016), 0.007, { n: nu, seg: 3 }));
  if (q > 3) laceBand(F, (u, v) => out(u, mix(from + 0.012, 0.992, v), 0.014), nu, { shade, raise: 0.008 });
  for (const e of [0, 1]) edging(F, f, e, q);
  if (!runes) return;
  const v0 = from - 0.075;
  for (let i = 0; i < 26; i++) {
    const u0 = 0.05 + (i / 26) * 0.9;
    runeCell(F, (s, t) => out(u0 + (s - 0.5) * 0.016, v0 + 0.022 - t * 0.05, 0.02), i * 3);
  }
}

/* Отворот вдоль разреза: полоса подкладки и шнур */
function edging(F, f, e, q) {
  const w = q > 3 ? 0.03 : 0.018,
    at = (s, v, k) => {
      const p = f(e ? 1 - s * w : s * w, v),
        l = Math.hypot(p[0], p[2]);
      return [p[0] * (1 + k / l), p[1], p[2] * (1 + k / l)];
    };
  F.add(
    'lining',
    sheet((s, t) => at(t, s, 0.01), { nu: 20, nv: 2, raise: 0.004, out: 'axis', shade: () => 0.95 }),
  );
  if (q > 3) laceBand(F, (s, t) => at(mix(0.06, 0.94, t), s, 0.015), 24);
  const line = s => Array.from({ length: 24 }, (_, i) => at(s, i / 23, 0.011));
  F.add('trim', cord(line(0), 0.012, { n: 32, seg: 5 }));
  if (q > 1) F.add('trim', cord(line(1), 0.006, { n: 32, seg: 3 }));
}

/* Верхний слой: полы с острыми углами, длиннее сзади */
function coat(F) {
  const { q, rich } = F.mats,
    n = 12,
    seed = 1.4, // те же складки, что у нижнего слоя: слои не пересекаются
    points = rich > 2 ? 6 : 4,
    long = rich > 2 ? 0.92 : 1.12,
    gap = v => mix(0.34, rich > 2 ? 0.86 : 0.95, v),
    low = a =>
      long - 0.24 * (1 - Math.cos(a)) * 0.5 - (0.16 + 0.03 * (q - 4)) * Math.pow(Math.abs(Math.sin((a * points) / 2)), 1.6),
    f = drape({ lift: 0.058, deep: 0.17, low, gap, n, seed });
  F.add('lining', sheet(f, { nu: 96, nv: 12, shade: crease(gap, n, seed, 1) }));
  border(F, f, { from: 0.88, nu: 96, runes: false, n, seed, gap });
}
