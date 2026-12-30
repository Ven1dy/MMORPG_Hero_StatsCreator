/**
 * Разметка тела: map(x, y, h) -> точка сцены. x и y - место на поверхности, h - высота над ней.
 * По этим функциям пластины, ремни и ткань изгибаются по телу.
 */
import { table } from './curves.js';
import { T } from '../../kit/three.js';
import { GIRTH, RIG } from '../rig.js';

const V = T.Vector3,
  girth = table(GIRTH);

/* Точка на поверхности base(x, y) со сдвигом h по нормали. out(p) - вектор примерно наружу */
const lifted = (base, out) => (x, y, h = 0) => {
  const p = base(x, y),
    e = 0.004,
    a = base(x + e, y).sub(p),
    b = base(x, y + e).sub(p),
    n = a.cross(b).normalize();
  if (n.dot(out(p, y)) < 0) n.negate();
  return p.addScaledVector(n, h);
};

/* Корпус: x - угол (0 спереди, плюс к левому плечу героя), y - высота */
export const torso = lifted(
  (a, y) => {
    const [w, d] = girth(y),
      s = Math.sin(a),
      c = Math.cos(a),
      chest = c > 0 ? 0.03 * c * Math.exp(-(((y - 2.62) / 0.16) ** 2)) : 0,
      back = 0.04 * Math.exp(-(((Math.abs(a) - 2.1) / 0.55) ** 2) - ((y - 2.58) / 0.2) ** 2),
      k = 1 + back / 0.3;
    return new V(Math.sign(s) * Math.abs(s) ** 0.88 * w * k, y, Math.sign(c) * Math.abs(c) ** 0.8 * d * k + chest);
  },
  p => new V(p.x, 0, p.z * 1.6),
);

/* Рука или нога: x - угол (0 спереди, плюс наружу от тела), y - номер сустава с дробной частью */
function limb(points, radii, side) {
  const c = new T.CatmullRomCurve3(points.map(p => new V(...p))),
    n = points.length - 1,
    r = table(radii.map((v, i) => [i, v])),
    /* Ось и направления считаются один раз с шагом 1/N, дальше берутся между соседними */
    N = 240,
    axis = Array.from({ length: N + 1 }, (_, i) => {
      const t = c.getTangent(i / N),
        f = new V(0, 0, 1).addScaledVector(t, -t.z).normalize(),
        s = new V().crossVectors(t, f).normalize();
      if (s.x * side < 0) s.negate();
      return [c.getPoint(i / N), f, s];
    });
  return (a, y, h = 0) => {
    const k = Math.min(1, Math.max(0, y / n)) * N,
      i = Math.min(N - 1, Math.floor(k)),
      q = k - i,
      R = r(y)[0] + h,
      [p, f, s] = axis[i],
      [p2, f2, s2] = axis[i + 1],
      C = Math.cos(a) * R,
      S = Math.sin(a) * R,
      at = j => {
        const u = p.getComponent(j) + f.getComponent(j) * C + s.getComponent(j) * S;
        return u + (p2.getComponent(j) + f2.getComponent(j) * C + s2.getComponent(j) * S - u) * q;
      };
    return new V(at(0), at(1), at(2));
  };
}

/* Разметка конечности строится один раз */
const limbs = {},
  once = (key, make) => (limbs[key] ??= make());

/* Рука: 1 - плечо, 2 - середина плеча, 3 - локоть, 4 - предплечье, 5 - запястье, 6 - кулак */
export const arm = (k, side) => {
  const s = RIG.shoulder[k],
    e = RIG.elbow[k],
    w = RIG.wrist[k],
    m = (a, b, q) => a.map((v, i) => v + (b[i] - v) * q);
  return once('arm' + k, () => limb(
    [[s[0] - 0.13 * side, s[1] + 0.03, 0], s, m(s, e, 0.5), e, m(e, w, 0.45), w, RIG.fist[k]],
    [0.1, 0.138, 0.122, 0.1, 0.1, 0.078, 0.08],
    side,
  ));
};

/* Нога: 0 - бедро, 1 - середина бедра, 2 - колено, 3 - икра, 4 - щиколотка */
export const leg = (k, side) => {
  const h = RIG.hip[k],
    n = RIG.knee[k],
    a = RIG.ankle[k],
    m = (p, b, q, z) => p.map((v, i) => v + (b[i] - v) * q + (i === 2 ? z : 0));
  return once('leg' + k, () => limb([h, m(h, n, 0.5, 0.02), n, m(n, a, 0.4, -0.02), a], [0.185, 0.176, 0.13, 0.125, 0.088], side));
};

/* Свободный лист: x вбок, y вдоль. bow - кривизна поперек, curl - вдоль, m - место и поворот */
export const leaf = (m, bow = 2, curl = 1) => (x, y, h = 0) => {
  const b = x * bow,
    q = y * curl,
    k = (1 - Math.cos(b)) / (bow || 1),
    lift = h - k,
    cy = curl ? Math.sin(q) / curl : y,
    cz = curl ? -(1 - Math.cos(q)) / curl : 0;
  return new V(
    bow ? Math.sin(b) / bow + Math.sin(b) * h : x,
    cy + Math.sin(q) * lift,
    cz + Math.cos(q) * lift,
  ).applyMatrix4(m);
};

/* Матрица листа: где начало, куда растет, куда смотрит лицевая сторона */
export function aim(p, along, face, s = 1) {
  const y = new V(...along).normalize(),
    x = new V().crossVectors(y, new V(...face)).normalize(),
    z = new V().crossVectors(x, y);
  return new T.Matrix4().makeBasis(x.multiplyScalar(s), y.multiplyScalar(s), z.multiplyScalar(s)).setPosition(...p);
}

/* Место на поверхности: точка, нормаль и матрица, где x вбок, y вверх по разметке, z наружу */
export function spot(map, x, y, h = 0) {
  const p = map(x, y, h),
    n = map(x, y, h + 0.01).sub(p).normalize(),
    v = map(x, y + 0.01, h).sub(p).normalize(),
    u = new V().crossVectors(v, n).normalize();
  v.crossVectors(n, u);
  return { p, n, m: new T.Matrix4().makeBasis(u, v, n).setPosition(p) };
}

/* Линия по точкам [x, y] разметки, сглаженная и разбитая на n частей. h - высота, число или функция (x, y).
   closed - кольцо: x это угол, последняя точка соединяется с первой через полный оборот */
export function trace(map, pts, h = 0, n = 24, closed = false) {
  const TAU = Math.PI * 2,
    k = pts.length,
    [x0, y0] = pts[k - 1],
    ring = closed ? [[x0 - TAU, y0], ...pts, [pts[0][0] + TAU, pts[0][1]], [pts[1][0] + TAU, pts[1][1]]] : pts,
    c = new T.CatmullRomCurve3(ring.map(p => new V(p[0], p[1], 0)), false, 'centripetal');
  return Array.from({ length: n + (closed ? 0 : 1) }, (_, i) => {
    const q = c.getPoint(closed ? (1 + (k * i) / n) / (k + 2) : i / n);
    return spot(map, q.x, q.y, h.call ? h(q.x, q.y) : h);
  });
}
