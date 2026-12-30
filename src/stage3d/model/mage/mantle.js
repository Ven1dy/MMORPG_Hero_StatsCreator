/**
 * Накидка на плечах и высокий стоячий воротник за капюшоном.
 */
import { around, folds, ragged, slit } from './form.js';
import { cord } from './metal.js';
import { mix, step, table } from './numbers.js';
import { laceBand } from './ornament.js';
import { sheet } from './weave.js';

/* Пелерина: [доля, высота, полуширина, полуглубина] от шеи к краю */
const CAPE = table([
  [0, 3.05, 0.17, 0.17],
  [0.2, 3.01, 0.29, 0.21],
  [0.45, 2.97, 0.52, 0.27],
  [0.7, 2.86, 0.68, 0.32],
  [1, 2.62, 0.77, 0.36],
]);

export function cape(F, q) {
  const worn = q === 0,
    n = 11,
    gap = v => mix(0.1, 0.34, v);
  const f = (u, v) => {
    const a = slit(u, gap(v)),
      long = worn ? 0.82 + 0.3 * ragged(a, 5) : q > 3 ? 1 + 0.16 * Math.pow(Math.abs(Math.cos(a)), 6) : 1,
      [y, w, d] = CAPE(Math.min(1, v * Math.min(1, long))),
      back = 1 - 0.2 * step(0.2, -0.7, Math.cos(a)),
      r = 0.035 * step(0.35, 1, v) * (folds(a, y, { n, seed: 2.2 }) - 0.3) + 0.012;
    return around(a, y - Math.max(0, v * long - 1) * 0.55, w + r, (d + r) * back);
  };
  const shade = (u, v, p) =>
    mix(0.45, 1.1, step(0, 0.35, v)) * mix(mix(1, 0.5, v), 1.05, folds(slit(u, gap(v)), p.y, { n, seed: 2.2 }));
  F.add(q > 3 ? 'lining' : 'cloth', sheet(f, { nu: 80, nv: 10, shade }));
  if (worn) return;
  const line = (v, k) =>
    Array.from({ length: 90 }, (_, i) => {
      const p = f(i / 89, v);
      return [p[0], p[1] + 0.003, p[2] * (1 + k)];
    });
  F.add('trim', cord(line(1, 0.004), 0.01, { n: 80, seg: 4 }));
  for (const u of [0, 1])
    F.add(
      'trim',
      cord(
        Array.from({ length: 10 }, (_, i) => f(u, 0.1 + i * 0.1)),
        0.01,
        { n: 16, seg: 5 },
      ),
    );
  if (q > 3) {
    F.add('trim', cord(line(0.8, 0.008), 0.006, { n: 80, seg: 3 }));
    laceBand(
      F,
      (u, v) => {
        const p = f(u, mix(0.81, 0.99, v));
        return p;
      },
      80,
      { raise: 0.01, shade },
    );
  }
}

/* Стоячий воротник за капюшоном: с q растет высота и отгиб углов */
export function collar(F, q) {
  const tall = [0, 0, 0, 0, 0.24, 0.28, 0.32, 0.4, 0.43, 0.46, 0.5][q],
    gap = v => mix(0.62, 0.92, v);
  const f = (u, v) => {
    const a = slit(u, gap(v)),
      horn = Math.pow(Math.abs(u * 2 - 1), 5),
      nape = Math.pow(Math.sin(u * Math.PI), 8),
      h = tall * (0.78 + 0.34 * horn + (q > 6 ? 0.12 * nape : 0)),
      open = 0.05 + 0.15 * v + 0.11 * v * v * (1 + horn * (q > 6 ? 0.9 : 0.3));
    return around(a, 2.99 + h * v, 0.235 + open, 0.2 + open * 0.95, -0.01);
  };
  const pleat = u => 0.8 + 0.2 * Math.abs(Math.cos(u * 21));
  F.add('cloth', sheet(f, { nu: 48, nv: 8, shade: (u, v) => pleat(u) * mix(0.45, 1.1, v) }));
  const edge = [];
  for (let i = 0; i <= 10; i++) edge.push(f(0, i / 10));
  for (let i = 1; i < 50; i++) edge.push(f(i / 50, 1));
  for (let i = 10; i >= 0; i--) edge.push(f(1, i / 10));
  F.add('trim', cord(edge, q > 6 ? 0.016 : 0.012, { n: 120, seg: 6 }));
  laceBand(
    F,
    (u, v) => {
      const p = f(u, mix(0.66, 0.95, v));
      return [p[0] * 1.02, p[1], p[2] * 1.02 - 0.004];
    },
    60,
  );
  if (q > 6)
    for (const u of [0.1, 0.23, 0.37, 0.5, 0.63, 0.77, 0.9])
      F.add(
        'trim',
        cord(
          Array.from({ length: 6 }, (_, i) => f(u, 0.15 + i * 0.17)),
          t => mix(0.012, 0.007, t),
          { n: 10, seg: 5 },
        ),
      );
}
