/**
 * Талисманы: рунная пластина, граненый ромб, медальон с деревом.
 */
import { hollow, jeweler, place } from './jewel-parts.js';
import { ball, both, facet, frame, grow, oval, pan, paired, ridge, round, stroke, sweep, thorn, vein } from './jewel-shapes.js';
import { briolette, mount, orb, pyramid, rosette, stud } from './jewel-stones.js';
import { T, TAU } from './parts.js';

const twin = (J, f) => [1, -1].forEach(s => J.at(place([0, 0, 0], [0, 0, 0], [s, 1, 1]), () => f(s)));
const spike = (J, m, a, r, l, w, z = 0) => J.at(place([0, 0, z], [0, 0, a]), () => J.add(m, sweep([[0, r, 0], [0, r + l, 0]], t => ridge(w * thorn(t), w * 0.6 * thorn(t), 1), { n: 6 })));

export function talisman(g, k) {
  const view = new T.Group();
  view.rotation.z = -0.1;
  g.add(view);
  const J = jeweler(view, k, hollow(-0.04, 0.1, 0.3)),
    { add } = J,
    hex = paired([[0, 0.84], [0.5, 0.48], [0.5, -0.5], [0, -0.92]]);
  // кольцо и ушко
  add('trim', sweep(oval(0.23, 0.21, 24).map(([x, y]) => [x, y + 1.1, 0]), round(0.042, 0.042), { n: 40, closed: true }), [0, 0, 0], [0, 0, 0], 1, 60);
  add('trim', sweep([[0, 0.76, 0.05], [0, 0.88, 0.09], [0, 0.96, 0], [0, 0.88, -0.09], [0, 0.76, -0.05]], t => round(0.1 - 0.03 * Math.sin(t * Math.PI), 0.03), { n: 14 }), [0, 0, 0], [0, 0, 0], 1, 60);
  // пластина с углублением и ступенчатый багет
  add(k.q ? 'enamel' : 'dark', pan(hex, [[0, 0.03], [0.88, 0.02], [0.96, 0.02], [0.96, -0.08], [0, -0.1]]));
  add('trim', frame(hex, [[-0.1, 0.01], [-0.085, 0.06], [-0.06, 0.06], [-0.035, 0.12], [0.02, 0.12], [0.06, 0.06], [0.06, -0.06], [0.02, -0.11], [-0.1, -0.1]]));
  add(k.g ? 'edge' : 'trim', frame(grow(hex, 0.76), [[-0.018, 0], [0, 0.05], [0.018, 0]]));
  // руна: столб, ромб вокруг камня и ветви
  const rune = k.q > 1 ? 'lit' : 'edge',
    line = (a, b) => add(rune, stroke([...a, 0.03], [...b, 0.03], 0.042, 0.055));
  line([0, 0.58], [0, 0.3]);
  line([0, -0.3], [0, -0.64]);
  twin(J, () => {
    line([0, 0.36], [0.3, 0.06]);
    line([0.3, 0.1], [0.3, -0.1]);
    line([0.3, -0.06], [0, -0.36]);
    line([0, 0.42], [0.2, 0.56 - 0.02]);
    line([0, -0.46], [0.19, -0.32 - 0.02]);
  });
  rosette(J, -0.1, 0.36);
  mount(J, oval(0.17 + k.g * 0.008, 0.17 + k.g * 0.008, 10), 0.13, [0, 0, 0.07], { claws: 0, rim: 0.05 });
  // шляпки по углам багета, на высоких ступенях камни и шипы
  for (const [i, [x, y]] of hex.entries()) {
    if (k.g < 2) add('edge', ball(0.05, 10), [x * 0.98, y * 0.98, 0.1], [0, 0, 0], [1, 1, 0.7], 80);
    else stud(J, 0.062, [x * 0.98, y * 0.98, 0.12]);
    if (k.g > 2 && i !== 0 && x) J.at(place([x, y, 0]), () => spike(J, 'trim', Math.atan2(-x, y), 0.04, 0.22 + k.g * 0.02, 0.1));
  }
  if (k.g > 1)
    twin(J, () => {
      add('trim', sweep([[0.54, 0.42, 0], [0.6, 0.18, 0.03], [0.6, -0.2, 0.03], [0.54, -0.44, 0]], t => vein(0.1 * both(t), 0.07 * both(t)), { n: 16 }));
      stud(J, 0.07, [0.6, -0.01, 0.07], 8, 1.4);
      if (k.g > 3) for (const y of [0.17, -0.19]) J.at(place([0.64, y, 0]), () => spike(J, 'trim', -TAU / 4, 0, 0.2, 0.08));
    });
  if (k.g) {
    add('trim', ball(0.05, 10), [0, -1.02, 0]);
    add('gem', briolette([[0.001, -0.16], [0.09, -0.02], [0.05, 0.08], [0.001, 0.14]], 6), [0, -1.2, 0]);
  }
  J.done();
}

export function talismanDiamond(g, k) {
  const J = jeweler(g, k, hollow(-0.12, 0.16, 0.4)),
    { add } = J,
    top = [0, 1.05, 0],
    low = [0, -1.05, 0],
    side = [0.78, -0.12, 0],
    apex = [0, 0.02, 0.5],
    mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t),
    base = paired([top, side, low].map(p => p.slice(0, 2)));
  // задняя сторона: пологая пирамида
  add('dark', pan(base, [[0, 0.02], [0.97, 0], [0.97, -0.03], [0, -0.3]]));
  add('trim', frame(base, [[-0.09, -0.02], [-0.06, 0.09], [0.0, 0.1], [0.05, 0.03], [0.04, -0.06], [-0.08, -0.09]]));
  rosette(J, -0.29, 0.3);
  twin(J, () => {
    for (const [a, b] of [[top, side], [side, low]]) {
      // грань: ступенчатая плита и вырезанный в ней узор
      const c = [0, 1, 2].map(i => (a[i] + b[i] + apex[i]) / 3),
        tri = [a, apex, b],
        ring = (s, h) => tri.map(p => mix(c, p, s).map((v, i) => v + [0.45, a === top ? 0.3 : -0.3, 0.8][i] * h)),
        slab = (m, s0, s1, h0, h1) => add(m, facet([ring(s0, h0), ring(s1, h1)]), [0, 0, 0], [0, 0, 0], 1, 20);
      slab(k.q ? 'enamel' : 'dark', 1, 0.99, 0, 0.005);
      slab('trim', 0.8, 0.68, 0, 0.055);
      add(k.g > 1 ? 'gem' : 'steel', pyramid(ring(0.63, 0.05), ring(0, 0.15)[0]), [0, 0, 0], [0, 0, 0], 1, 5);
    }
    add('trim', sweep([side, mix(side, apex, 0.5), apex], ridge(0.075, 0.075, 1), { n: 8 }));
  });
  for (const p of [top, low]) add('trim', sweep([p, mix(p, apex, 0.5), apex], ridge(0.075, 0.075, 1), { n: 8 }));
  // камень на вершине в граненом воротнике
  const r = 0.24 + k.g * 0.012;
  J.at(place([0, 0.02, 0.42]), () => {
    add('trim', frame(oval(r, r, k.g ? 32 : 8), [[-0.03, -0.12], [-0.02, 0.05], [0.02, 0.09], [0.06, 0.05], [0.09, -0.04], [0.1, -0.16]]));
    add('glass', orb(r * 0.99, r * 0.8), [0, 0, 0.02], [0, 0, 0], 1, 80);
    const n = [0, 4, 8, 8, 12][k.g];
    for (let i = 0; i < n; i++) spike(J, i % 2 ? 'edge' : 'trim', (i / n) * TAU, r + 0.06, i % 2 ? 0.12 : 0.2, 0.06, -0.03);
  });
  if (k.g > 1) for (const [x, y] of base) stud(J, 0.07, [x * 0.97, y * 0.97, 0.11]);
  // острия по углам и лучи вдоль ребер основания
  if (k.g > 2) {
    for (const [x, y] of base) J.at(place([x, y, -0.02]), () => spike(J, 'trim', x ? -Math.sign(x) * TAU / 4 : y > 0 ? 0 : TAU / 2, -0.04, 0.27, 0.15));
    twin(J, () => {
      for (const [a, b, turn] of [[top, side, -0.98], [side, low, -2.27]])
        for (const t of k.g > 3 ? [0.25, 0.5, 0.75] : [0.5]) J.at(place([...mix(a, b, t).slice(0, 2), -0.03]), () => spike(J, 'trim', turn, 0, t === 0.5 ? 0.26 : 0.17, 0.1));
    });
  }
  J.done();
}
export { talismanTree } from './jewel-tree.js';
