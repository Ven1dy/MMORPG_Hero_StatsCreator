/**
 * Крупные гербы: голова льва на щитке, орел с раскрытыми крыльями, звезда с камнем, круглый медальон.
 */
import { TAU } from '../../kit/math.js';
import { smoothCurve } from '../../kit/shapes.js';
import { T } from '../../kit/three.js';
import { lion } from './lion.js';
import { geometry } from './shell.js';
import { flat } from './strip.js';

/* Лев радиуса r по матрице места m */
export const lionAt = (bag, m, r, mat = 'trim') => {
  const k = m.clone().multiply(new T.Matrix4().makeScale(r, r, r * 0.7));
  for (const g of lion()) bag.add(mat, g, k);
};

/* Круглый щиток с ободом. Лицо +z, радиус r */
export function disc(bag, m, r, mat = 'plate') {
  const face = new T.CylinderGeometry(1, 1.06, 0.2, 28).rotateX(Math.PI / 2),
    k = m.clone().multiply(new T.Matrix4().makeScale(r, r, r));
  bag.add(mat, face, k);
  bag.add('trim', new T.TorusGeometry(1, 0.11, 6, 32).translate(0, 0, 0.1), k);
}

/* Звезда-компас: восемь лучей и камень. Лицо +z, длина луча r */
export function star(bag, m, r, gem = 0.24) {
  const p = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU,
      l = i % 2 ? 0.62 : 1,
      at = (q, d, z) => [Math.sin(q) * d, Math.cos(q) * d, z],
      tip = at(a, l, 0.02),
      top = at(a, 0.1, 0.15);
    p.push(at(a - 0.39, 0.3, 0.02), top, tip, top, at(a + 0.39, 0.3, 0.02), tip);
  }
  const k = m.clone().multiply(new T.Matrix4().makeScale(r, r, r));
  bag.add('trim', geometry(p.flat(), new Array(p.length * 2).fill(0), p.map((_, i) => i)), k);
  bag.gemAt(m.clone().multiply(new T.Matrix4().makeTranslation(0, 0, r * 0.16)), { w: r * gem, h: r * gem * 1.5, n: 6 });
}

/* Перо на пластине: от корня к концу через изгиб, конец закруглен */
function feather(bag, at, on, pts, w, h, lift, mat) {
  const c = smoothCurve(pts.map(([x, y]) => [x, y, 0])).getPoints(7);
  bag.line(at, c.map(v => on(v.x, v.y)), { mat, lift, w: k => w * Math.min(1, 0.45 + k * 1.5) * Math.sqrt(Math.max(0, 1 - k ** 6)) + 0.0006, h: k => h * (1 - k * 0.45) });
}

/* Орел на пластине at с центром в точке s, t. k - масштаб: размах крыльев 0,6 при k = 1. small - без нижнего ряда */
export function eagle(bag, at, s, t, k = 1, { mat = 'trim', small, up = 0 } = {}) {
  const on = flat(at, s, t, k),
    quill = (pts, w, h, lift) => feather(bag, at, on, pts, w * k, h * k, up + lift * k, mat),
    fan = (n, len, w, lift, h) => {
      for (const x of [-1, 1])
        for (let i = 0; i < n; i++) {
          const v = i / (n - 1),
            a = -1.5 + v * 2.2,
            r = [0.035 + v * 0.16, 0.015 + v * 0.115 + 0.03 * Math.sin(v * 3.1)],
            l = len * (0.72 + 0.5 * v),
            d = [Math.cos(a) * l, Math.sin(a) * l];
          quill([r, [r[0] + d[0] * 0.5 + 0.012, r[1] + d[1] * 0.5 - 0.012], [r[0] + d[0], r[1] + d[1]]].map(([p, q]) => [p * x, q]), w, h, lift);
        }
    };
  fan(small ? 6 : 8, 0.19, small ? 0.034 : 0.035, 0.001, 0.012);
  if (!small) fan(7, 0.1, 0.03, 0.01, 0.013);
  for (let i = -2; i <= 2; i++) quill([[i * 0.008, -0.08], [i * 0.018, -0.17], [i * 0.036, -0.29 + Math.abs(i) * 0.035]], 0.021, 0.013, 0.004);
  /* Плечи крыльев, тело, шея с клювом в сторону */
  for (const x of [-1, 1]) quill([[0, 0], [x * 0.1, 0.085], [x * 0.215, 0.15]], 0.022, 0.018, 0.018);
  quill([[0, 0.07], [0, -0.02], [0, -0.15]], 0.048, 0.034, 0.012);
  quill([[0, 0.03], [-0.004, 0.105], [0.006, 0.142]], 0.028, 0.034, 0.012);
  bag.line(at, [on(-0.012, 0.137), on(0.018, 0.143), on(0.043, 0.136), on(0.056, 0.118)], { mat, w: v => k * (0.021 - 0.02 * v), h: 0.034 * k, lift: up + 0.012 * k });
}
