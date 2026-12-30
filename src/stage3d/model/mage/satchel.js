/**
 * Сумка со свитками на левом боку: место за спиной занято плащом.
 */
import { TAU } from '../../kit/math.js';
import { T } from '../../kit/three.js';
import { waist } from './belt-hang.js';
import { facing, jewel } from './gems.js';
import { cord } from './metal.js';
import { mix } from './numbers.js';
import { laceBand, runeCell } from './ornament.js';
import { sheet } from './weave.js';

export function addSatchel(F) {
  const { q } = F.mats,
    a = 1.62,
    p = waist(a, 1.8, 0.09),
    m = facing(p, [Math.sin(a), -0.1, Math.cos(a)]),
    put = g => g.applyMatrix4(m),
    big = 1 + 0.02 * q;
  /* мешок: сечение - сглаженный прямоугольник, низ шире верха */
  const bag = (u, v, k = 0) => {
    const w = u * TAU,
      c = Math.cos(w),
      s = Math.sin(w),
      r = 1 / Math.pow(Math.abs(c) ** 3.4 + Math.abs(s) ** 3.4, 1 / 3.4),
      fat = 1 - 0.42 * v * v - 0.6 * Math.pow(1 - v, 7);
    return [
      s * r * (0.112 * big * (1 - 0.12 * v) * (1 - 0.35 * Math.pow(1 - v, 7)) + k),
      mix(-0.14, 0.1, v),
      c * r * (0.064 * fat + k),
    ];
  };
  F.add('leather', put(sheet(bag, { nu: 40, nv: 12, closed: true, thick: 0.008, shade: (u, v) => mix(0.6, 1.05, v) })));
  /* клапан перекинут вперед */
  const flap = (u, v) => {
    const x = u * 2 - 1,
      y = v < 0.3 ? 0.1 + 0.014 * Math.sin((v / 0.3) * Math.PI) : mix(0.1, -0.055 - 0.035 * (1 - x * x), (v - 0.3) / 0.7),
      z = v < 0.3 ? mix(-0.045, 0.048, v / 0.3) : 0.05 + 0.022 * Math.sin(((v - 0.3) / 0.7) * 1.9);
    return [x * 0.116 * big, y, z];
  };
  F.add('leather', put(sheet(flap, { nu: 14, nv: 12, thick: 0.008, shade: () => 1.25 })));
  const edge = [];
  for (let i = 3; i <= 12; i++) edge.push(flap(0, i / 12));
  for (let i = 1; i < 10; i++) edge.push(flap(i / 10, 1));
  for (let i = 12; i >= 3; i--) edge.push(flap(1, i / 12));
  if (q) F.add('trim', put(cord(edge, 0.007, { n: 60, seg: 5 })));
  if (q > 3)
    put(
      laceBand(
        F,
        (s, t) => {
          const f = flap(mix(0.06, 0.94, s), mix(0.72, 0.97, t));
          return [f[0], f[1], f[2] + 0.006];
        },
        14,
        { out: [0, 0, 1] },
      ),
    );
  const v3 = (x, y, z) => new T.Vector3(x, y, z).applyMatrix4(m).toArray(),
    n = new T.Vector3(0, 0, 1).transformDirection(m).toArray();
  if (q > 1) jewel(F, v3(0, -0.062, 0.078), n, 0.022);
  if (q > 6) put(runeCell(F, (s, t) => [(s - 0.5) * 0.06, 0.02 + (t - 0.5) * 0.08, 0.082], 9));
  const count = [1, 2, 2, 3, 3, 3, 4, 4, 5, 5, 5][q];
  for (let i = 0; i < count; i++) {
    const x = (i - (count - 1) / 2) * 0.046,
      lean = new T.Matrix4().makeRotationZ(-x * 2.4).multiply(new T.Matrix4().makeRotationX(i % 2 ? -0.16 : 0.05));
    scroll(F, g => g.applyMatrix4(lean).applyMatrix4(m), x * 0.8, 0.2 + 0.03 * Math.sin(i * 2.3), i % 2 ? -0.018 : 0.012, q);
  }
  for (const s of [-1, 1])
    F.add(
      'leather',
      cord([waist(a + s * 0.1, 2.1, 0.02), waist(a + s * 0.13, 2.0, 0.06), v3(s * 0.1, 0.07, -0.03)], 0.013, { n: 14, seg: 6 }),
    );
}

/* Свиток: спираль бумаги, наконечник и перевязь */
function scroll(F, put, x, top, z, q) {
  const f = (u, v) => {
    const a = u * TAU * 2.2,
      r = 0.013 + 0.0042 * u * 2.2;
    return [x + Math.cos(a) * r, mix(-0.04, top, v), z + Math.sin(a) * r];
  };
  F.add('paper', put(sheet(f, { nu: 34, nv: 2, shade: u => mix(0.5, 1, u) })));
  F.add(
    q > 1 ? 'trim' : 'leather',
    put(
      cord(
        [
          [x, top - 0.02, z],
          [x, top + 0.012, z],
          [x, top + 0.02, z],
          [x, top + 0.042, z],
        ],
        t => (t < 0.6 ? 0.009 : 0.015 * Math.sin((t - 0.55) * 6.6) + 0.002),
        { n: 12, seg: 8 },
      ),
    ),
  );
  F.add(
    'leather',
    put(
      cord(
        Array.from({ length: 10 }, (_, i) => [
          x + Math.cos((i / 10) * TAU) * 0.024,
          top - 0.055,
          z + Math.sin((i / 10) * TAU) * 0.024,
        ]),
        0.005,
        { closed: true, n: 18, seg: 5 },
      ),
    ),
  );
}
