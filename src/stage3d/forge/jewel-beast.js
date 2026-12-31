/**
 * Глаз зверя: кольцо из чешуйчатой змеи держит глаз, когти впиваются в оправу.
 */
import { hollow, jeweler, place } from './jewel-parts.js';
import { eyeball } from './jewel-eye.js';
import { ball, frame, oval, pan, ridge, round, sweep, thorn, vein } from './jewel-shapes.js';
import { rosette, stud } from './jewel-stones.js';
import { TAU } from './parts.js';

const R = 0.72;
const on = (a, r, z = 0) => [Math.sin(a) * r, Math.cos(a) * r, z];
const slim = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));

/* Тело змеи: чешуя рядами, хвост тонкий, спина с гребнем */
function body(J, k) {
  const from = 0.3,
    span = TAU - 0.28,
    line = Array.from({ length: 40 }, (_, i) => {
      const t = i / 39;
      return on(from + t * span, R + 0.12 * (1 - slim(t, 0, 0.16)) - 0.05 * slim(t, 0.93, 1), -0.05 + 0.17 * slim(t, 0.86, 1) - 0.06 * (1 - slim(t, 0, 0.12)));
    }),
    thick = t => (0.035 + 0.125 * slim(t, 0, 0.3)) * (1 - 0.22 * slim(t, 0.88, 1)),
    rows = 34;
  J.add('trim', sweep(line, t => {
    const w = thick(t);
    return Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * TAU,
        saw = 1 - ((t * rows + (i % 2) / 2) % 1),
        q = w * (0.93 + (Math.sin(a) > -0.3 && k.q ? 0.13 * saw : 0.05));
      return [-Math.cos(a) * q, Math.sin(a) * q];
    });
  }, { n: rows * 5 }), [0, 0, 0], [0, 0, 0], 1, 24);
}

/* Голова зверя лицом к зрителю, нос вдоль -y */
function head(J, k) {
  const { add } = J;
  add('trim', sweep([[0, 0.2, 0], [0, 0.08, 0.05], [0, -0.1, 0.04], [0, -0.34, -0.02]], t => {
    const w = 0.13 + 0.075 * Math.sin(Math.min(1, t * 1.6) * Math.PI) - 0.055 * t;
    return [[-w, -0.02], [-w * 0.8, 0.07], [-w * 0.3, 0.11], [0, 0.14], [w * 0.3, 0.11], [w * 0.8, 0.07], [w, -0.02], [w * 0.6, -0.09], [-w * 0.6, -0.09]];
  }, { n: 14 }), [0, 0, 0], [0, 0, 0], 1, 30);
  for (const s of [1, -1])
    J.at(place([0, 0, 0], [0, 0, 0], [s, 1, 1]), () => {
      add('trim', sweep([[0.05, 0.12, 0.13], [0.15, 0.02, 0.15], [0.14, -0.12, 0.11]], t => ridge(0.045 * (1 - t * 0.6), 0.04), { n: 8 }));
      add(k.q > 1 ? 'lit' : 'edge', ball(0.034, 8), [0.135, -0.03, 0.12], [0, 0, 0], [1, 1.3, 0.8], 80);
      add('pupil', ball(0.014, 6), [0.055, -0.27, 0.075]);
      // рога и ушные плавники
      const h = [0.18, 0.28, 0.36, 0.42, 0.48][k.g];
      add(k.g > 1 ? 'edge' : 'trim', sweep([[0.09, 0.12, 0.07], [0.17, 0.12 + h * 0.5, 0.09], [0.13 + h * 0.4, 0.12 + h, 0.02]], t => round(0.052 * thorn(t, 0.7), 0.05 * thorn(t, 0.7), 7), { n: 12 }), [0, 0, 0], [0, 0, 0], 1, 60);
      if (k.g) add('trim', sweep([[0.15, 0.05, 0.02], [0.28, 0.12, 0.03], [0.36 + k.g * 0.02, 0.22, -0.02]], t => vein(0.085 * thorn(t, 0.6), 0.035), { n: 10 }));
      if (k.g > 2) add('trim', sweep([[0.17, -0.06, 0.02], [0.28, -0.04, 0.03], [0.37, 0.03, 0]], t => ridge(0.055 * thorn(t), 0.035, 1), { n: 8 }));
    });
  if (k.g) stud(J, 0.055, [0, 0.07, 0.17], 6, 1.4);
}

export function eyeBeast(g, k) {
  const J = jeweler(g, k, hollow(-0.2, 0.08, 0.35)),
    { add } = J,
    r = 0.47;
  add('dark', pan(oval(0.68, 0.68, 40), [[0, -0.12], [0.8, -0.1], [1, 0], [0.9, -0.16], [0, -0.26]]));
  add('trim', frame(oval(r + 0.04, r + 0.04, 56), [[-0.05, -0.02], [-0.04, 0.12], [0, 0.15], [0.045, 0.11], [0.07, 0.02], [0.06, -0.06]]));
  eyeball(J, r, 0.06, { slit: 0.17 });
  rosette(J, -0.23, 0.45);
  body(J, k);
  // голова сверху, морда лежит на краю оправы
  J.at(place([0, R + 0.02, 0.17], [0.3, 0, 0], 1.3), () => head(J, k));
  // когти: из-за кольца поверх тела змеи к глазу
  const claws = [[], [2.1, 4.2], [1.75, 3.15, 4.55], [1.6, 2.63, 3.67, 4.7], [1.45, 2.3, 3.15, 4, 4.85]][k.g];
  for (const a of claws) {
    J.at(place([0, 0, 0], [0, 0, -a]), () => {
      add('edge', sweep([[0, 0.92, -0.05], [0, 0.87, 0.15], [0, 0.68, 0.27], [0, 0.45, 0.22]], t => ridge(0.1 * thorn(t, 0.65), 0.07 * thorn(t, 0.5), 0.8), { n: 16 }));
      add('trim', ball(0.095, 10), [0, 0.93, -0.03], [0, 0, 0], [1.1, 0.8, 0.9], 60);
      if (k.g > 2) add('trim', sweep([[0, 0.95, -0.03], [0, 1.22, -0.03]], t => ridge(0.085 * thorn(t), 0.06 * thorn(t), 1), { n: 6 }));
    });
  }
  J.done();
}
