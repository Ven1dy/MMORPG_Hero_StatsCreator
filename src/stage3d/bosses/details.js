/**
 * Детали боссов поверх лепки: рога, когти, зубы, гребень вдоль спины, щитки по брюху.
 */
import { smoothCurve } from '../kit/shapes.js';
import { T } from '../kit/three.js';
import { tube } from '../kit/tube.js';
import { aim, facet, mix, paint, raw, rgb, step } from '../beasts/pet-mesh.js';

export const BONE_DARK = rgb('#1d1714');
export const BONE_TIP = rgb('#a8937a');

const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = a => {
  const l = Math.hypot(...a) || 1;
  return a.map(v => v / l);
};

/* Рог по точкам: r - толщина у основания, rings - число колец */
export function horn(points, r, { rings = 9, from = BONE_DARK, to = BONE_TIP, skin = [0.42, 0, 0.35, 1], n = 26 } = {}) {
  const c = smoothCurve(points),
    l = c.getLength();
  return paint(
    tube(c, t => r * (1 - t) ** 0.75 * (1 + 0.1 * Math.max(0, Math.sin(t * rings * 6.28)) * (1 - t)) + 0.004, n, 9),
    p => mix(from, to, (Math.hypot(...add(p, points[0], -1)) / l) ** 1.4 * 1.25),
    skin,
  );
}

/* Коготь или шип: изогнутый конус из at вдоль dir, bend - куда загнут конец */
export const claw = (at, dir, l, r, bend = [0, -0.4, 0], from = BONE_DARK, to = BONE_TIP) => {
  const d = unit(dir);
  return horn([at, add(at, d, l * 0.5), add(add(at, d, l), bend, l)], r, { rings: 0, from, to, n: 6 });
};

/* Светящийся глаз с вертикальным зрачком на поверхности f: at - точка внутри головы, dir - наружу, look - куда смотрит */
export function gaze(f, at, dir, look, r, color, lid) {
  const p = add(surface(f, at, unit(dir)), unit(dir), -r * 0.35),
    d = unit(look),
    side = unit(cross([0, 1, 0], d)),
    dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    ball = new T.SphereGeometry(1, 18, 14),
    cap = new T.SphereGeometry(1.16, 14, 6, 0, Math.PI * 2, 0, 1.05);
  cap.rotateX(0.3);
  cap.rotateZ(Math.sign(p[0]) * 0.55);
  return [
    paint(aim(cap, p, d, r), lid, [0.6, 0, 0.5, 0]),
    paint(aim(ball, p, d, r), (_, n) => {
      const x = dot(n, side),
        y = n[1] - d[1] * dot(n, d),
        slit = Math.abs(x) / (0.17 * Math.sqrt(Math.max(0, 1 - y * y * 2.2)) + 0.001);
      return dot(n, d) < 0.35 ? lid : slit < 1 ? [0.004, 0.003, 0.003] : color.map(v => 1 + (v - 1) * (1.25 - Math.min(1, Math.hypot(x, y)) * 0.85));
    }, [0.15, 0, 0, 0]),
  ];
}

/* Круглый глаз зверя: темный зрачок, светящаяся радужка, веко кольцом. at, dir, look, r - как у gaze */
export function orb(f, at, dir, look, r, color, lid) {
  const p = add(surface(f, at, unit(dir)), unit(dir), -r * 0.2),
    d = unit(look),
    near = n => n[0] * d[0] + n[1] * d[1] + n[2] * d[2],
    ring = new T.TorusGeometry(1.02, 0.3, 10, 26),
    /* полюс шара смотрит вперед: кольца вершин совпадают с краем зрачка и радужки */
    ball = new T.SphereGeometry(1, 28, 24).rotateX(Math.PI / 2);
  ring.scale(1.18, 0.92, 1);
  return [
    paint(aim(ring, p, d, r), (_, n) => mix(lid, [0.006, 0.01, 0.022], step(0.1, -0.7, n[1])), [0.45, 0, 0.1, 2]),
    paint(aim(ball, p, d, r), (_, n) => (near(n) > 0.95 ? [0.002, 0.003, 0.006] : near(n) > 0.75 ? color : [0.006, 0.01, 0.022]), [0.08, 0, 0, 0]),
  ];
}

/* Плоский треугольный шип гребня */
export const blade = (at, dir, h, w, thick, from, to) => {
  const g = new T.ConeGeometry(1, 1, 4, 3, true),
    p = g.attributes.position;
  /* острие отклонено назад */
  for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) - (p.getY(i) + 0.5) ** 2 * 0.9);
  g.rotateX(Math.PI / 2);
  g.rotateZ(Math.PI / 2);
  g.translate(0, 0, 0.42);
  return paint(aim(facet(g), at, dir, [thick, w, h]), q => mix(from, to, Math.hypot(...add(q, at, -1)) / h - 0.1), [0.45, 0, 0.5, 1]);
};

/* Точки линии с направлением: walk(линия, n, f(точка, касательная, t)) */
export function walk(points, n, f) {
  const c = smoothCurve(points);
  return Array.from({ length: n }, (_, i) => {
    const t = n > 1 ? i / (n - 1) : 0;
    return f(c.getPointAt(t).toArray(), c.getTangentAt(t).toArray(), t);
  });
}

/* Точка поверхности тела в сторону d от точки p внутри: луч идет изнутри, соседние части тела ему не мешают */
export function surface(f, p, d) {
  let t = 0;
  for (let i = 0; i < 40; i++) {
    const s = f(...add(p, d, t));
    if (s > -0.001) break;
    t -= s * 0.95;
  }
  return add(p, d, t);
}

/* Гребень вдоль линии внутри тела. up(t) - куда растет, size(t) - высота */
export const ridge = (f, points, n, up, size, from, to) =>
  walk(points, n, (p, d, t) => {
    const u = up(t),
      s = size(t);
    return blade(add(surface(f, p, u), u, -0.02), unit(add(u, d, 0.75)), s, s * 0.34, s * 0.09 + 0.008, from, to);
  });

/* Щитки поперек брюха: line - линия внутри тела, down(t) - сторона брюха, wide(t) - полуугол охвата */
export function bands(f, line, n, down, wide, color, skin, lift = 0.03) {
  const M = 10;
  return walk(line, n, (p, d, t) => {
    const c = smoothCurve(line),
      step = c.getLength() / (n - 1),
      y = down(t),
      side = unit(cross(d, y)),
      pos = [],
      ix = [];
    for (const [k, h] of [[-0.62, 0.0], [-0.1, 0.75], [0.42, 1], [0.6, 0.1]])
      for (let j = 0; j <= M; j++) {
        const a = ((j / M) * 2 - 1) * wide(t),
          o = unit(add(y.map(v => v * Math.cos(a)), side, Math.sin(a))),
          q = surface(f, add(p, d, k * step), o);
        pos.push(...add(q, o, h * lift * (1 - (Math.abs(j / M - 0.5) * 2) ** 4)));
      }
    for (let r = 0; r < 3; r++)
      for (let j = 0; j < M; j++) {
        const o = r * (M + 1) + j;
        ix.push(o, o + M + 1, o + 1, o + 1, o + M + 1, o + M + 2);
      }
    /* Грани всегда смотрят наружу */
    const a = raw(pos, ix).attributes.normal.array;
    if (a[48] * y[0] + a[49] * y[1] + a[50] * y[2] < 0) ix.reverse();
    return paint(raw(pos, ix), q => color(q, t), skin);
  });
}
