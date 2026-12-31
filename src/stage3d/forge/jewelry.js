/**
 * Украшения: амулет на цепи, серьга с каплей, перстень с камнем в когтях.
 */
import { hollow, jeweler, place } from './jewel-parts.js';
import { ball, beads, both, chain, frame, oval, pan, ridge, rope, round, sweep, thorn, vein } from './jewel-shapes.js';
import { briolette, cut, mount, rosette, stud } from './jewel-stones.js';
import { T, TAU, lathe } from './parts.js';

/* Отразить деталь: работа выполняется для правой и левой стороны */
const twin = (J, f) => [1, -1].forEach(s => J.at(place([0, 0, 0], [0, 0, 0], [s, 1, 1]), () => f(s)));
const drop = (r, h, n = 8) => briolette([[0.001, -h * 0.5], [r * 0.62, -h * 0.3], [r, -h * 0.06], [r * 0.8, h * 0.14], [r * 0.3, h * 0.38], [0.001, h * 0.5]], n);

/* Лист пальметты длиной l от центра вниз, повернутый на угол a */
const petal = (J, m, a, l, w, z, bend = 0.05) =>
  J.at(place([0, 0, z], [0, 0, a]), () => J.add(m, sweep([[0, -0.12, 0], [bend * 0.5, -l * 0.5, 0.05], [bend, -l * 0.82, 0.04], [bend * 1.1, -l, 0]], t => vein(w * both(t ** 1.35, 0.9), 0.085 * both(t * 0.88 + 0.1, 0.6)), { n: 18 })));

export function necklace(g, k) {
  const J = jeweler(g, k, hollow(-0.12, 0.1, 0.25)),
    { add } = J,
    loop = [[0, 0.34, 0.04], [0.28, 0.42, 0.02], [0.5, 0.6, -0.04], [0.55, 0.82, -0.11], [0.36, 1, -0.18], [0, 1.06, -0.22], [-0.36, 1, -0.18], [-0.55, 0.82, -0.11], [-0.5, 0.6, -0.04], [-0.28, 0.42, 0.02]],
    stone = [[0.27, 0.27], [0.27, 0.33], [0.28, 0.35], [0.29, 0.36], [0.3, 0.37]][k.g];
  if (k.q) chain(add, 'trim', loop, 24, 0.1, 0.031, true);
  else add('wrap', sweep(loop, rope(0.048, 32), { n: 110, closed: true }));
  // ушко, на котором висит подвеска
  add('trim', frame(oval(0.09, 0.13, 20), round(0.038, 0.06)), [0, 0.27, 0.05], [0, 0.4, 0], 1, 60);
  J.at(place([0, -0.22, 0.05]), () => {
    const rim = oval(stone[0] + 0.1, stone[1] + 0.1, 40);
    add('dark', pan(rim, [[0, 0.03], [1, 0.03], [1, -0.06], [0, -0.1]]));
    add('trim', frame(rim, [[-0.045, 0], [-0.03, 0.055], [0, 0.07], [0.035, 0.04], [0.04, -0.04], [-0.02, -0.07]]));
    rosette(J, -0.08, 0.26);
    mount(J, oval(...stone, k.g ? 12 : 8, 0.26), k.g ? 0.2 : 0.12, [0, 0, 0.09], { claws: k.g ? 4 : 0, rim: 0.05 });
    // пальметта: чем выше ступень, тем больше листьев
    const long = [0, 0.9, 0.94, 0.96, 0.98][k.g];
    if (k.g) petal(J, 'trim', 0, long, 0.2, 0.01, 0);
    twin(J, () => {
      if (k.g) petal(J, 'trim', 0.66, 0.84, 0.19, -0.03);
      if (k.g > 1) petal(J, 'trim', 1.27, 0.78, 0.17, -0.06);
      if (k.g > 2) petal(J, 'trim', 1.84, 0.74, 0.15, -0.09);
      if (k.g > 3) petal(J, 'trim', 2.36, 0.74, 0.12, -0.12);
      // в просветах между листьями: светлые острия и малые камни
      if (k.g > 3) for (const [a, l] of [[0.35, 0.92], [0.98, 0.9], [1.56, 0.86]]) petal(J, 'edge', a, l, 0.09, -0.11, 0.03);
      if (k.g > 1) for (const a of [0.36, 0.98]) stud(J, 0.058, [Math.sin(a) * (stone[0] + 0.17), -Math.cos(a) * (stone[1] + 0.17), 0.07]);
    });
    if (!k.g) return add('trim', ball(0.055, 10), [0, -0.42, 0]);
    beads(add, 'edge', oval(stone[0] + 0.1, stone[1] + 0.1, k.g > 1 ? 24 : 12), 0.024, 0.075);
    add('trim', ball(0.045, 10), [0, -long - 0.01, 0]);
    add('gem', drop(0.085, 0.28, 6), [0, -long - 0.17, 0]);
  });
  if (k.g > 1) twin(J, () => stud(J, 0.075, [0.33, 0.45, 0.07]));
  J.done();
}

export function earring(g, k) {
  const J = jeweler(g, k),
    { add } = J,
    w = 0.036;
  add('trim', sweep([[-0.36, 0.42, 0], [-0.33, 0.6, 0], [-0.24, 0.86, 0], [-0.02, 1.02, 0], [0.17, 0.9, 0], [0.17, 0.68, 0], [0.03, 0.5, 0], [0, 0.38, 0]], t => round(w * Math.min(1, 0.45 + t * 3), w, 8), { n: 44 }), [0, 0, 0], [0, 0, 0], 1, 60);
  add('trim', ball(0.055, 10), [0.02, 0.45, 0]);
  add('trim', frame(oval(0.075, 0.09, 18), round(0.024, 0.03)), [0, 0.32, 0], [0, 0.9, 0], 1, 60);
  // колпачок с лепестками, обнимающими каплю
  add('trim', lathe([[0.001, 0.02], [0.13, 0.03], [0.17, 0.07], [0.12, 0.11], [0.09, 0.15], [0.11, 0.18], [0.06, 0.22], [0.001, 0.25]].map(([r, y]) => [r, y])));
  const n = k.g ? 6 : 4,
    long = [0.2, 0.3, 0.36, 0.4, 0.42][k.g],
    R = 0.29 + k.g * 0.006;
  for (let i = 0; i < n; i++)
    J.at(place([0, 0, 0], [0, (i / n) * TAU, 0]), () => add('trim', sweep([[0, 0.07, 0.1], [0, -0.06, 0.2], [0, -0.06 - long * 0.5, R + 0.01], [0, -0.06 - long, R * 0.95]], t => vein(0.085 * thorn(t, 0.6), 0.035), { n: 10, up: () => new T.Vector3(0, 0, 1) })));
  add('gem', briolette([[0.001, -0.92], [R * 0.4, -0.72], [R * 0.86, -0.5], [R, -0.3], [R * 0.8, -0.1], [0.08, 0.05]], k.q ? 9 : 7));
  add('trim', lathe([[0.001, -0.16], [0.035, -0.12], [0.05, -0.07], [0.085, 0], [0.07, 0.05], [0.001, 0.06]]), [0, -0.89, 0]);
  if (k.g > 1) {
    // полумесяц держит каплю снизу, рога сходятся к колпачку
    const span = 2.15 + k.g * 0.07,
      on = (u, r = 0) => [Math.sin(u * span) * (0.46 + r), -0.42 - Math.cos(u * span) * (0.6 + r), 0],
      arc = Array.from({ length: 17 }, (_, i) => on((i - 8) / 8));
    add('trim', sweep(arc, t => vein(0.012 + 0.115 * both(t, 1.1), 0.02 + 0.05 * both(t)), { n: 48 }));
    for (const u of k.g > 2 ? [-0.46, -0.23, 0, 0.23, 0.46] : [-0.3, 0, 0.3]) stud(J, 0.068 - Math.abs(u) * 0.04, [...on(u).slice(0, 2), 0.05]);
    // лучи по внешнему краю и подвески под ними
    if (k.g > 2)
      for (const u of [-0.58, -0.35, -0.12, 0.12, 0.35, 0.58]) add('trim', sweep([on(u, 0.05), on(u, 0.24 - Math.abs(u) * 0.12)], t => ridge(0.06 * thorn(t), 0.045 * thorn(t), 1), { n: 6 }));
    if (k.g > 3) for (const u of [-0.24, 0, 0.24]) add('gem', drop(0.06, 0.26, 6), [on(u)[0], on(u)[1] - 0.26, 0]);
  }
  J.done();
}

export function ring(g, k) {
  const view = new T.Group();
  view.rotation.set(0.86, 0.6, -0.22, 'XYZ');
  g.add(view);
  const J = jeweler(view, k),
    { add } = J,
    R = 0.72,
    up = (t, o) => new T.Vector3(o.x, o.y, 0).normalize(),
    pt = (a, r, z = 0) => [Math.sin(a) * r, Math.cos(a) * r, z],
    circle = Array.from({ length: 28 }, (_, i) => pt(-(i / 28) * TAU, R)),
    top = t => Math.max(0, Math.cos(t * TAU)) ** 3,
    wide = [0.13, 0.14, 0.15, 0.16, 0.17][k.g];
  // гладкий обод внутри
  add('trim', sweep(circle, t => {
    const w = wide * (1 + 0.5 * top(t));
    return [[-w, -0.01], [-w, 0.05], [-w * 0.75, 0.075], [w * 0.75, 0.075], [w, 0.05], [w, -0.01], [w * 0.7, -0.04], [-w * 0.7, -0.04]];
  }, { n: 72, up, closed: true }));
  // витые пряди снаружи
  const strands = [1, 2, 3, 3, 3][k.g] + (k.q === 1 ? 1 : 0);
  if (k.q)
    for (let s = 0; s < strands; s++) {
      const f = (s / strands) * TAU,
        line = Array.from({ length: 80 }, (_, i) => {
          const a = (i / 80) * TAU,
            x = a * 6 + f;
          return pt(-a, R + 0.085 + 0.03 * Math.cos(x * (strands > 2 ? 2 : 1)), wide * 0.62 * Math.sin(x));
        });
      add(s === 1 && k.g > 1 ? 'edge' : 'trim', sweep(line, round(0.058, 0.05, 6), { n: 120, up, closed: true }), [0, 0, 0], [0, 0, 0], 1, 62);
    }
  // плечи: листья поднимаются от обода к камню
  const Y = R + 0.2;
  if (k.g)
    for (const s of [1, -1])
      for (const z of [1, -1]) {
        add('trim', sweep([pt(s * 1.35, R + 0.05, z * 0.05), pt(s * 0.95, R + 0.13, z * 0.17), pt(s * 0.55, R + 0.17, z * 0.24), pt(s * 0.3, Y + 0.13, z * 0.31)], t => vein(0.1 * both(t * 0.85 + 0.1), 0.055 * both(t * 0.8 + 0.1)), { n: 16, up }));
        if (k.g > 2) add('trim', sweep([pt(s * 1.0, R + 0.1, z * 0.12), pt(s * 0.8, R + 0.22, z * 0.26), pt(s * 0.72, R + 0.42, z * 0.3)], t => ridge(0.07 * thorn(t), 0.05 * thorn(t), 1), { n: 10, up }));
      }
  // чаша и камень
  add('trim', lathe([[0.001, -0.1], [0.16, -0.06], [0.24, 0.04], [0.27, 0.09], [0.32, 0.14], [0.3, 0.18], [0.001, 0.18]]), [0, Y - 0.08, 0]);
  J.at(place([0, Y + 0.13, 0], [-Math.PI / 2, 0, 0]), () => {
    const r = [0.29, 0.35, 0.36, 0.37, 0.38][k.g] - (k.q ? 0 : 0.02);
    mount(J, oval(r, r, k.g ? 12 : 8, 0.26), k.g ? 0.25 : 0.15, [0, 0, 0.03], { claws: k.g ? 6 : 4, rim: 0.06, from: 0.25 });
    if (k.g > 1) beads(add, 'edge', oval(r + 0.115, r + 0.115, 20), 0.034, 0.02);
    if (k.g > 3)
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU + 0.2;
        J.at(place([0, 0, 0], [0, 0, a]), () => add('trim', sweep([[0, r + 0.12, -0.03], [0, r + 0.22, 0.02], [0, r + 0.3, 0.14]], t => ridge(0.07 * thorn(t), 0.05 * thorn(t), 1), { n: 8 })));
      }
  });
  // малые камни на плечах смотрят от оси
  if (k.g > 1)
    for (const s of [1, -1]) J.at(new T.Matrix4().makeRotationZ(-s * 0.74).multiply(place([0, R + 0.16, 0], [-Math.PI / 2, 0, 0])), () => stud(J, 0.09, [0, 0, 0]));
  J.done();
}
