/**
 * Верх мантии: стан, пелерина на плечах, высокий воротник и нагрудный знак.
 */
import { TAU } from '../../kit/math.js';
import { around, folds, slit, torso } from './form.js';
import { jewel } from './gems.js';
import { cape, collar } from './mantle.js';
import { addPlate, cord } from './metal.js';
import { mix, step } from './numbers.js';
import { laceBand } from './ornament.js';
import { front } from './stole.js';
import { sheet } from './weave.js';

export function addRobe(F) {
  const { q, rich } = F.mats;
  const body = (u, v) => {
    const a = u * TAU,
      y = mix(2.06, 3.02, v),
      [w, d] = torso(y),
      pull = 0.02 * step(2.75, 2.2, y) * (folds(a, y * 0.6, { n: 10, seed: 0.6 }) - 0.3);
    return around(a, y, w + pull, d + pull);
  };
  F.add(
    'cloth',
    sheet(body, {
      nu: 56,
      nv: 10,
      closed: true,
      shade: (u, v, p) => mix(0.6, 1.05, step(2.1, 2.4, p.y)) * mix(0.6, 1, folds(u * TAU, p.y * 0.6, { n: 10, seed: 0.6 })),
    }),
  );
  if (q) vest(F, body, q);
  cape(F, q);
  if (q > 3) collar(F, q);
  if (rich > 1) pectoral(F, q);
}

/* Жилет второго тона: спереди расходится к плечам, край со шнуром и шитьем */
function vest(F, body, q) {
  const gap = v => mix(0.32, 0.8, v),
    f = (u, v, k = 0.009) => {
      const p = body(slit(u, gap(v)) / TAU, v * 0.78),
        l = Math.hypot(p[0], p[2]);
      return [p[0] * (1 + k / l), p[1], p[2] * (1 + k / l)];
    };
  F.add(
    'lining',
    sheet(f, { nu: 48, nv: 10, shade: (u, v, p) => mix(0.6, 1.1, folds(slit(u, gap(v)), p.y * 0.6, { n: 10, seed: 0.6 })) }),
  );
  for (const e of [0, 1]) {
    F.add(
      'trim',
      cord(
        Array.from({ length: 10 }, (_, i) => f(e, i / 9, 0.012)),
        0.01,
        { n: 18, seg: 5 },
      ),
    );
    if (q > 3) laceBand(F, (u, v) => f(e ? 1 - 0.045 * (1 - v) - 0.004 : 0.004 + 0.045 * v, u, 0.012), 14);
  }
}

/* Нагрудный знак с камнем и цепями к плечам */
function pectoral(F, q) {
  const y = 2.7,
    z = front(0, y) + 0.018,
    big = q > 6 ? 1.25 : 1;
  for (const [dir, w, l] of [
    [1, 0.062, 0.1],
    [-1, 0.055, 0.17],
  ])
    addPlate(F, {
      spine: [
        [0, y - dir * 0.02, z],
        [0, y + dir * l * 0.5 * big, z + 0.012],
        [0, y + dir * l * big, z - 0.012],
      ],
      side: [1, 0, 0],
      width: v => w * big * Math.pow(1 - v, 0.7) * (0.75 + 0.6 * Math.sin(v * 2.6)),
      bulge: 0.014,
      rim: 0.007,
      dark: 0.9,
      nv: 8,
    });
  for (const s of [-1, 1]) {
    addPlate(F, {
      spine: [
        [s * 0.015, y, z],
        [s * 0.09 * big, y + 0.035, z - 0.004],
        [s * 0.19 * big, y + 0.12, z - 0.05],
      ],
      side: [0, 1, 0],
      width: v => 0.04 * big * Math.pow(1 - v, 0.8) * (0.8 + Math.sin(v * 3)),
      bulge: 0.012,
      rim: 0.006,
      dark: 0.9,
      nv: 8,
    });
    const chain = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10,
        x = mix(0.17 * big, 0.43, t);
      chain.push([s * x, mix(y + 0.11, 2.95, t) - 0.09 * Math.sin(t * Math.PI), front(x, 2.8) + 0.02 - 0.05 * t]);
    }
    if (q > 5)
      F.add(
        'trim',
        cord(chain, t => 0.006 + 0.003 * Math.abs(Math.sin(t * 40)), { n: 60, seg: 5 }),
      );
  }
  jewel(F, [0, y, z + 0.018], [0, 0.05, 1], 0.036 * big, { tall: 1.25 });
}
