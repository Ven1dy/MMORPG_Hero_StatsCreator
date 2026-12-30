/**
 * Книга на поясе: обложка, страницы, уголки, застежка и цепь.
 */
import { T } from '../../kit/three.js';
import { extrude } from '../../kit/shapes.js';
import { hang, waist } from './belt-hang.js';
import { jewel } from './gems.js';
import { cord } from './metal.js';
import { mix } from './numbers.js';
import { runeCell } from './ornament.js';
import { sheet } from './weave.js';

/* Книга: обложка огибает блок страниц, уголки, застежка и цепь */
export function book(F, q) {
  const a = 0.86,
    m = hang(a, 1.79, 0.075, -0.1),
    W = 0.1,
    H = 0.135,
    D = 0.034,
    put = g => g.applyMatrix4(m);
  const cover = (u, v) => {
    const t = u * 2 - 1,
      bend = Math.min(1, (1 - Math.abs(t)) / 0.22),
      x = Math.abs(t) > 0.78 ? 0 : 0,
      along = mix(-W, W, Math.min(1, Math.abs(t) / 0.86 + x) ** 0.9),
      z = Math.sign(t) * D * Math.min(1, Math.abs(t) * 7) * (0.9 + 0.1 * bend);
    return [along + (Math.abs(t) < 0.12 ? -0.012 : 0), (v - 0.5) * 2 * H, z];
  };
  F.add('leather', put(sheet(cover, { nu: 40, nv: 4, thick: 0.01, inner: 0.7 })), 1);
  const w = W - 0.012,
    pages = extrude(
      [
        [-W, -D + 0.012],
        [w, -D + 0.012],
        [w - 0.012, 0],
        [w, D - 0.012],
        [-W, D - 0.012],
      ],
      (H - 0.016) * 2,
      0.002,
      1,
    );
  F.add('paper', put(pages.rotateX(Math.PI / 2)), 0.9);
  const line = (pts, r) => F.add('trim', put(cord(pts, r, { n: pts.length * 4, seg: 5 })));
  const z = D + 0.004;
  line(
    [
      [-W + 0.01, H, z],
      [W, H, z],
      [W, -H, z],
      [-W + 0.01, -H, z],
      [-W + 0.01, H, z],
    ],
    0.007,
  );
  for (const y of [-0.6, 0.6])
    line(
      [
        [W * 0.3, y * H, z + 0.002],
        [W + 0.006, y * H, z],
        [W + 0.012, y * H, 0],
        [W + 0.006, y * H, -z],
      ],
      0.011,
    );
  const o = [0, 0, z].map((v, i) => m.elements[i] * 0 + v);
  const c = new T.Vector3(...o).applyMatrix4(m),
    n = new T.Vector3(0, 0, 1).transformDirection(m);
  jewel(F, c.toArray(), n.toArray(), 0.03, { tall: 1.3 });
  if (q > 6)
    for (const y of [-0.62, 0.62])
      runeCell(
        F,
        (s, t) => new T.Vector3((s - 0.5) * 0.05, y * H + (t - 0.5) * 0.07, z + 0.006).applyMatrix4(m).toArray(),
        y > 0 ? 3 : 8,
      );
  for (const x of [-0.7, 0.7]) {
    const top = new T.Vector3(x * W, H, 0).applyMatrix4(m),
      b = waist(a + x * 0.12, 2.06, 0.02);
    F.add(
      'trim',
      cord(
        [b, [mix(b[0], top.x, 0.5), mix(b[1], top.y, 0.6), mix(b[2], top.z, 0.5)], top.toArray()],
        t => 0.007 + 0.004 * Math.abs(Math.sin(t * 22)),
        { n: 26, seg: 5 },
      ),
    );
  }
}
