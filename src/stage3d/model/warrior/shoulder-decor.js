/**
 * Наплечники старших качеств: шипы, кристаллы, крылья из пластин, парящие клинки.
 */
import { vec3 } from '../../kit/math.js';
import { T } from '../../kit/three.js';
import { blade, horn, leaf, plateWing, spike } from './blades.js';
import { ribbonRing } from './helm-crest.js';

export function shoulderDecor(bag, o) {
  const make = { 7: spikes, 8: crystals, 9: wings, 10: floating }[o.q];
  if (make) bag.mirrored(() => bag.within(new T.Matrix4().makeTranslation(-0.1, -0.055, 0), () => make(bag, o)));
}

/* Три больших шипа и ряд малых по кромке */
function spikes(bag) {
  const list = [
    [[0.5, 3.1, -0.05], [0.58, 3.3, -0.08], [0.55, 3.56, -0.1], 0.05],
    [[0.68, 3.02, 0], [0.86, 3.14, 0], [0.9, 3.42, -0.03], 0.055],
    [[0.78, 2.88, 0.02], [0.96, 2.92, 0.02], [1.05, 3.1, 0], 0.044],
  ];
  for (const [a, b, c, r] of list) {
    const d = vec3(...b).sub(vec3(...a));
    bag.add('plate', horn([a, b, c], r, { n: 20, seg: 7, rings: 6 }));
    bag.add('trim', ribbonRing(vec3(...a).addScaledVector(d, 0.28).toArray(), d.toArray(), r * 0.98, r * 0.24));
  }
}

/* Осколки кристалла из чаши и острые пластины за ними */
function crystals(bag) {
  const list = [
    [0.44, 3.12, -0.04, 0.06, 0.34, 0.05],
    [0.56, 3.12, 0.05, 0.16, 0.46, 0.06],
    [0.66, 3.04, -0.06, 0.24, 0.36, 0.052],
    [0.74, 2.96, 0.06, 0.28, 0.24, 0.044],
    [0.8, 2.86, -0.03, 0.27, 0.12, 0.036],
  ];
  for (const [x, y, z, dx, dy, w] of list) {
    const e = [x + dx, y + dy, z * 1.4];
    bag.add('crystal', blade([[x, y, z], [x + dx * 0.45, y + dy * 0.5, z * 1.2], e], [0.3, 0, 1], leaf(w, 0.55), k => w * 0.62 * (1 - k * 0.9), 5));
    bag.add('trim', blade([[x - 0.015, y - 0.02, z + 0.05], [x + dx * 0.25, y + dy * 0.22, z + 0.06], [x + dx * 0.5, y + dy * 0.46, z + 0.05]], [0, 0, 1], spike(w * 0.7), 0.01, 7));
  }
}

/* Веер перьев над плечом, направлен вверх и наружу */
function wings(bag) {
  plateWing(bag, {
    root: [[0.46, 3.12, 0.02], [0.84, 2.82, 0]],
    tip: k => [0.12 + k * 0.26, 0.46 - k * 0.4, -0.05],
    face: [0.35, 0.15, 1],
    bow: [0.1, 0.04, 0],
    n: 9,
    w: 0.05,
    layers: 3,
  });
}

/* Парящие клинки дугой вокруг плеча и светящиеся штрихи между ними */
function floating(bag) {
  for (let i = 0; i < 5; i++) {
    const a = 1.72 - i * 0.42,
      d = [Math.cos(a), Math.sin(a), 0],
      at = (r, z = 0) => [0.52 + d[0] * r, 2.86 + d[1] * r, z],
      l = [0.22, 0.32, 0.36, 0.28, 0.18][i];
    bag.add('plate', blade([at(0.44), at(0.44 + l * 0.45, 0.02), at(0.44 + l, 0)], [0, 0, 1], leaf(0.05, 0.35), 0.017, 10));
    bag.add('trim', blade([at(0.45, 0.012), at(0.44 + l * 0.4, 0.034), at(0.44 + l * 0.72, 0.02)], [0, 0, 1], leaf(0.016, 0.3), 0.012, 8));
    bag.add('rune', blade([at(0.39), at(0.4, 0.004), at(0.43)], [0, 0, 1], leaf(0.026, 0.5), 0.008, 5));
  }
}
