/**
 * Глаза и артефакты: глаз в веках, глаз зверя в змеином кольце, звезда-компас, вихрь.
 */
import { hollow, jeweler, place } from './jewel-parts.js';
import { eyeball } from './jewel-eye.js';
import { almond, ball, beads, both, frame, oval, pan, ridge, rope, sweep, thorn, vein } from './jewel-shapes.js';
import { orb, rosette, stud } from './jewel-stones.js';
import { TAU } from './parts.js';

export { eyeBeast } from './jewel-beast.js';

const twin = (J, f) => [1, -1].forEach(s => J.at(place([0, 0, 0], [0, 0, 0], [s, 1, 1]), () => f(s)));
const around = (J, n, f, from = 0) => {
  for (let i = 0; i < n; i++) J.at(place([0, 0, 0], [0, 0, from + (i / n) * TAU]), () => f(i));
};

export function eye(g, k) {
  const J = jeweler(g, k, hollow(-0.1, 0.16, 0.3)),
    { add } = J,
    line = almond(0.84, 0.98, 64),
    r = 0.5;
  // чаша, внешний багет, канат вокруг глаза
  add(k.q ? 'enamel' : 'dark', pan(line, [[0, 0], [0.6, 0.02], [0.95, 0], [0.96, -0.14], [0, -0.26]]));
  add('trim', frame(line, [[-0.09, 0], [-0.075, 0.08], [-0.03, 0.12], [0.03, 0.09], [0.07, 0.02], [0.05, -0.1], [-0.06, -0.16]]));
  add('trim', frame(oval(r + 0.05, r + 0.05, 56), [[-0.06, -0.02], [-0.05, 0.13], [-0.01, 0.17], [0.045, 0.13], [0.075, 0.03], [0.07, -0.04]]));
  rosette(J, -0.22, 0.5);
  eyeball(J, r, 0.08, { slit: 0.2 });
  if (k.q) add(k.g ? 'edge' : 'trim', sweep(oval(r + 0.125, r + 0.125, 28).map(p => [...p, 0.05]), rope(0.036, 30), { n: 120, closed: true }));
  // веки: два серпа, сходящиеся к вершинам
  twin(J, () => {
    const w = 0.12 + k.g * 0.006;
    add('trim', sweep([[0.02, 0.95, 0.06], [0.44, 0.62, 0.12], [0.68, 0, 0.14], [0.44, -0.62, 0.12], [0.02, -0.95, 0.06]], t => vein(w * both(t), 0.075 * both(t)), { n: 36 }));
  });
  if (k.g)
    for (const s of [0, TAU / 2])
      J.at(place([0, 0, 0], [0, 0, s]), () => {
        // лист у вершины и завитки по бокам от него
        add('trim', sweep([[0, 0.56, 0.12], [0, 0.78, 0.19], [0, 1.02 + k.g * 0.035, 0.08]], t => vein(0.13 * both(t * 0.9 + 0.1, 0.8), 0.06), { n: 12 }));
        if (k.g > 1) stud(J, 0.075, [0, 0.74, 0.22], 8, 1.3);
      });
  if (k.g > 1)
    twin(J, () => {
      stud(J, 0.075, [0.72, 0, 0.21], 8, 1.4);
      for (const y of [1, -1]) stud(J, 0.05, [0.61, 0.42 * y, 0.2]);
    });
  // ресницы-лучи
  const rays = [[], [], [], [0.85, 1.25, 1.89, 2.29], [0.5, 0.82, 1.14, 1.46, 1.68, 2, 2.32, 2.64]][k.g];
  twin(J, () =>
    rays.forEach(a => {
      const [x, y] = [Math.sin(a) * 0.82, Math.cos(a) * 0.92];
      add('trim', sweep([[x * 0.96, y * 0.96, -0.03], [x * 1.12, y * 1.12, 0.01], [x * 1.3, y * 1.24, -0.04]], t => ridge(0.095 * thorn(t), 0.06 * thorn(t), 1), { n: 8 }));
    }),
  );
  J.done();
}

export function artifact(g, k) {
  const J = jeweler(g, k, hollow(-0.1, 0.12, 0.4)),
    { add } = J,
    r = 0.36 + k.g * 0.008,
    /* луч звезды: граненый клинок, самое широкое место у оправы */
    ray = (a, l, w, z, m = 'trim') =>
      J.at(place([0, 0, z], [0, 0, a]), () =>
        add(m, sweep([[0, 0.16, 0], [0, 0.42, 0.03], [0, l, -0.02]], t => ridge(t < 0.32 ? w * (0.6 + t * 1.25) : w * ((1 - t) / 0.68) + 1e-3, 0.17 * (1 - t * 0.85), 0.5), { n: 22 })),
      );
  for (const [a, l] of [[0, 1.14], [TAU / 2, 1.14], [TAU / 4, 0.96], [-TAU / 4, 0.96]]) {
    ray(a, l, 0.27, 0.02);
    // светлая жила вдоль ребра
    if (k.g) J.at(place([0, 0, 0.02], [0, 0, a]), () => add(k.g > 1 ? 'lit' : 'edge', sweep([[0, 0.5, 0.14], [0, l * 0.86, 0.035]], t => ridge(0.022 * both(t * 0.9 + 0.1), 0.02), { n: 8 })));
  }
  if (k.q) for (let i = 0; i < 4; i++) ray(TAU / 8 + (i * TAU) / 4, 0.8 + k.g * 0.015, 0.21, -0.05, k.g ? 'steel' : 'trim');
  // шкала компаса
  if (k.g) {
    add('trim', frame(oval(0.66, 0.66, 96), t => {
      const c = Math.cos(t * TAU * 32) > 0.2 ? 0.03 : 0;
      return [[-0.045, -0.02], [-0.03, 0.025], [-0.005, 0.025], [0, 0.015 + c], [0.03, 0.01 + c], [0.045, -0.02], [0, -0.05]];
    }), [0, 0, -0.02]);
  }
  if (k.g > 2) around(J, k.g > 3 ? 16 : 8, () => add('trim', sweep([[0, 0.6, -0.08], [0, 0.93, -0.08]], t => ridge(0.06 * thorn(t), 0.04 * thorn(t), 1), { n: 6 })), TAU / 32 + (k.g > 3 ? 0 : TAU / 32));
  // оправа большого камня
  rosette(J, -0.14, 0.4);
  add('dark', pan(oval(r + 0.12, r + 0.12, 40), [[0, 0.1], [1, 0.1], [1, -0.12], [0, -0.16]]));
  add('trim', frame(oval(r + 0.05, r + 0.05, 48), [[-0.06, 0.02], [-0.05, 0.17], [-0.015, 0.2], [0.03, 0.17], [0.05, 0.1], [0.09, 0.08], [0.11, 0], [0.08, -0.12]]));
  add('glass', orb(r, r * 0.85, 0.15), [0, 0, 0.14], [0, 0, 0], 1, 80);
  if (k.g > 1) beads(add, 'edge', oval(r + 0.115, r + 0.115, 24), 0.026, 0.11);
  around(J, 4, () => {
    if (k.g) add('trim', sweep([[0, r + 0.16, 0.08], [0, r + 0.07, 0.23], [0, r - 0.05, 0.27]], t => ridge(0.075 * (1 - t * 0.7), 0.05, 0.6), { n: 8 }));
  }, 0);
  if (k.g > 1) around(J, 4, () => stud(J, 0.062, [0, 0.62, 0.05]), TAU / 8);
  if (k.g > 2) for (const [x, y] of [[0, 0.68], [0, -0.68], [0.66, 0], [-0.66, 0]]) stud(J, 0.058, [x, y, 0.09], 8, 1);
  J.done();
}

export function artifactVortex(g, k) {
  const J = jeweler(g, k, hollow(-0.16, 0.16, 0.35)),
    { add } = J,
    r = 0.46;
  add('glass', orb(r, r * 0.9, 0.45), [0, 0, 0.04], [0, 0, 0], 1, 80);
  add('trim', frame(oval(r + 0.03, r + 0.03, 56), [[-0.05, -0.08], [-0.035, 0.08], [0, 0.11], [0.04, 0.08], [0.06, 0], [0.04, -0.12]]));
  add('dark', pan(oval(r + 0.05, r + 0.05, 40), [[0, -0.1], [1, -0.08], [0.8, -0.24], [0, -0.32]]));
  rosette(J, -0.27, 0.32);
  /* виток: дуга от угла a длиной turn, радиус растет от r0 до r1, подъем z0..z1 */
  const coil = (m, a, turn, r0, r1, w, z0, z1, f = vein) => {
    const line = Array.from({ length: 16 }, (_, i) => {
      const t = i / 15,
        q = a + t * turn,
        R = r0 + (r1 - r0) * t ** 1.5;
      return [Math.cos(q) * R, Math.sin(q) * R, z0 + (z1 - z0) * t + 0.08 * Math.sin(t * Math.PI)];
    });
    add(m, sweep(line, t => f(w * both(t * 0.94 + 0.05, 0.85), w * 0.75 * both(t * 0.94 + 0.05, 0.7)), { n: 44 }));
  };
  const arms = [2, 3, 3, 4, 5][k.g];
  for (let i = 0; i < arms; i++) {
    const a = 0.5 + (i / arms) * TAU;
    coil('trim', a, 3.3, r + 0.07, 1.04, 0.12, 0.06, -0.06);
    if (k.g) coil(k.g > 1 ? 'edge' : 'steel', a + 0.5, 2.3, r + 0.1, 0.9, 0.06, 0, -0.1, ridge);
    if (k.g > 1) coil('lit', a + 0.32, 1.9, r + 0.1, 0.84, 0.022, 0.05, 0, ridge);
  }
  // тонкие языки металла заходят на камень
  for (let i = 0; i < (k.g ? 3 : 0); i++) {
    const a = (i / 3) * TAU + 1.2,
      line = Array.from({ length: 8 }, (_, j) => {
        const t = j / 7,
          R = r + 0.06 - t * 0.2;
        return [Math.cos(a - t * 1.25) * R, Math.sin(a - t * 1.25) * R, 0.07 + 0.36 * Math.sqrt(Math.max(0, 1 - (R / (r + 0.07)) ** 2)) + 0.03];
      });
    add('trim', sweep(line, t => ridge(0.06 * both(t * 0.9 + 0.1), 0.045 * both(t * 0.9 + 0.1), 0.6), { n: 16 }));
  }
  if (k.g > 1)
    for (let i = 0; i < arms; i++) {
      const a = 0.5 + (i / arms) * TAU + 1.75;
      stud(J, 0.066, [Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0.17]);
    }
  if (k.g > 2)
    for (let i = 0; i < arms; i++) {
      const a = 0.5 + (i / arms) * TAU + 3.26;
      add('gem', ball(0.062, 7), [Math.cos(a) * 1.03, Math.sin(a) * 1.03, -0.05], [0, 0, 0], 1, 10);
    }
  J.done();
}
