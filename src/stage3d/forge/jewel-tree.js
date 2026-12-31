/**
 * Медальон с деревом: ветви и корни растут от ствола, на концах листья.
 */
import { hollow, jeweler, place } from './jewel-parts.js';
import { beads, frame, oval, pan, ridge, rope, round, spin, sweep, thorn } from './jewel-shapes.js';
import { cut, rosette, stud } from './jewel-stones.js';
import { TAU } from './parts.js';

/* Ветвь: от точки p под углом a (0 - вверх) длиной l, толщиной w; делится до глубины n */
function grown(J, m, p, a, l, w, n, leaves, sway = 1) {
  const q = [p[0] - Math.sin(a) * l, p[1] + Math.cos(a) * l],
    c = [(p[0] + q[0]) / 2 + Math.cos(a) * l * 0.12 * sway, (p[1] + q[1]) / 2 + Math.sin(a) * l * 0.12 * sway],
    end = n ? 0.62 : 0.3;
  J.add(m, sweep([[...p, 0], [...c, 0.012], [...q, 0]], t => round(w * (1 - t * (1 - end)), w * (1 - t * (1 - end)) * 0.9, 6), { n: 5 }), [0, 0, 0], [0, 0, 0], 1, 70);
  if (!n) return leaves.push([...q, a]);
  const fork = 0.5 - 0.03 * n;
  grown(J, m, q, a + fork, l * 0.76, w * 0.62, n - 1, leaves, -sway);
  grown(J, m, q, a - fork * 0.86, l * 0.8, w * 0.62, n - 1, leaves, sway);
}

export function talismanTree(g, k) {
  const J = jeweler(g, k, hollow(-0.12, 0.08, 0.28)),
    { add } = J,
    rim = oval(0.9, 0.9, 72),
    wood = k.g ? 'glass' : 'edge',
    leaves = [];
  add(k.q ? 'enamel' : 'dark', pan(rim, [[0, -0.1], [0.5, -0.08], [0.8, -0.03], [0.96, 0.03], [0.98, -0.12], [0, -0.2]]));
  rosette(J, -0.18, 0.6);
  // обод с насечкой
  add('trim', frame(rim, t => {
    const c = 0.018 * Math.max(0, Math.cos(t * TAU * 36));
    return [[-0.09, 0], [-0.075, 0.07], [-0.04, 0.09], [-0.01, 0.075 + c], [0.05, 0.075 + c], [0.09, 0.02], [0.08, -0.08], [-0.05, -0.14]];
  }));
  if (k.g) add('edge', sweep(oval(0.79, 0.79, 24).map(p => [...p, 0.02]), rope(0.026, 40), { n: 120, closed: true }));
  // ствол, крона, корни
  J.at(place([0, 0, 0.02]), () => {
    add(wood, sweep([[-0.02, -0.42, 0], [0.03, -0.24, 0.02], [-0.01, -0.06, 0.02], [0, 0.06, 0]], t => round(0.115 - 0.05 * Math.sin(t * Math.PI * 0.8), 0.08, 8), { n: 10 }), [0, 0, 0], [0, 0, 0], 1, 70);
    const deep = k.g ? 3 : 2;
    for (const [a, l, y, s] of [[0.05, 0.25, 0.04, 1], [0.72, 0.27, -0.02, 1], [-0.7, 0.27, 0, -1], [1.3, 0.24, -0.1, 1], [-1.3, 0.24, -0.08, -1]]) grown(J, wood, [0, y], a, l, 0.052, Math.abs(a) > 1 ? deep - 1 : deep, leaves, s);
    for (const [a, l, w] of [[2.0, 0.3, 0.055], [-2.0, 0.3, 0.055], [2.6, 0.24, 0.05], [-2.6, 0.24, 0.05], [Math.PI, 0.2, 0.045]]) grown(J, wood, [Math.sin(-a) * 0.05, -0.38], a, l * 0.72, w, 1, [], Math.sign(a));
  });
  // листья: у простой вещи голые ветви
  if (k.g)
    for (const [i, [x, y, a]] of leaves.entries()) {
      const r = k.g > 1 ? 0.062 : 0.05;
      if (Math.hypot(x, y) < 0.76) add(k.g > 1 && i % 3 === 0 ? 'lit' : 'gem', cut([[0, 1.3], [-0.7, 0.2], [0, -1], [0.7, 0.2]].map(p => p.map(v => v * r)), 0.03), [x, y, 0.06], [0, 0, a]);
    }
  if (k.g > 1) for (let i = 0; i < 4; i++) stud(J, 0.085, [...spin([0, 0.92], (i / 4) * TAU), 0.09]);
  if (k.g > 1) beads(add, 'edge', oval(0.92, 0.92, 24, TAU / 48), 0.026, 0.085);
  // лучи по внешнему краю
  const n = [0, 0, 0, 8, 16][k.g];
  for (let i = 0; i < n; i++) {
    const big = i % (n / 4) === 0;
    J.at(place([0, 0, -0.02], [0, 0, (i / n) * TAU]), () => add('trim', sweep([[0, 0.94, 0], [0, big ? 1.24 : 1.12, 0]], t => ridge((big ? 0.13 : 0.09) * thorn(t), 0.06 * thorn(t), 1), { n: 6 })));
  }
  if (k.g < 3) add('trim', frame(oval(0.1, 0.1, 18), round(0.034, 0.04)), [0, 1.07, 0], [0, 0.5, 0], 1, 60);
  J.done();
}
