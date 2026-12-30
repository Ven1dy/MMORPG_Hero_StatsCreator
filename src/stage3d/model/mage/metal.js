/**
 * Металл мага: выгнутая пластина с кантом, шнур, камень в оправе и кристалл.
 */
import { TAU, vec3 } from '../../kit/math.js';
import { T } from '../../kit/three.js';
import { mix, step } from './numbers.js';
import { buffer, finish, sheet } from './weave.js';

/* Шнур через точки: r - радиус или функция от t */
export function cord(points, r, { closed = false, n, seg = 6 } = {}) {
  const line = points.map(p => (p.isVector3 ? p : vec3(...p))).filter((p, i, a) => !i || p.distanceTo(a[i - 1]) > 1e-3), // без повторов: иначе длина отрезка 0
    c = new T.CatmullRomCurve3(line, closed, 'centripetal'),
    count = n || Math.max(6, points.length * 2),
    size = typeof r === 'function' ? r : () => r,
    P = Array.from({ length: count + 1 }, (_, i) => c.getPoint(i / count)),
    b = buffer(),
    t = vec3(),
    x = vec3(0.3, 0.2, 1),
    y = vec3();
  for (let i = 0; i <= count; i++) {
    const back = i ? i - 1 : closed ? count - 1 : 0,
      next = i < count ? i + 1 : closed ? 1 : count;
    t.subVectors(P[next], P[back]).normalize();
    x.addScaledVector(t, -x.dot(t)).normalize(); // рамка переносится вдоль линии без закрутки
    y.crossVectors(t, x);
    const k = size(i / count);
    for (let j = 0; j <= seg; j++) {
      const a = (j / seg) * TAU,
        s = Math.cos(a),
        q = Math.sin(a),
        nx = x.x * s + y.x * q,
        ny = x.y * s + y.y * q,
        nz = x.z * s + y.z * q;
      b.p.push(P[i].x + nx * k, P[i].y + ny * k, P[i].z + nz * k);
      b.n.push(nx, ny, nz);
      b.uv.push(j / seg, i / count);
      if (i < count && j < seg) {
        const m = i * (seg + 1) + j;
        b.ix.push(m, m + 1, m + seg + 1, m + 1, m + seg + 2, m + seg + 1);
      }
    }
  }
  return finish(b);
}

/* Пластина вдоль хребта. spine - точки, side - направление поперек, width(v) - полуширина,
   bulge - выгиб, ridge - ребро по центру, thick - толщина. Ответ: функция точки f(u, v) */
export function plateSurface({ spine, side, out = [0, 0, 1], width, bulge = 0.05, ridge = 0, curl = 0 }) {
  const c = new T.CatmullRomCurve3(
      spine.map(p => vec3(...p)),
      false,
      'centripetal',
    ),
    A0 = vec3(...side).normalize();
  /* лицо пластины смотрит в сторону out */
  if (
    vec3()
      .crossVectors(c.getTangent(0.4), A0)
      .dot(vec3(...out)) < 0
  )
    A0.negate();
  let last = -1,
    hold;
  const frame = v => {
    if (v === last) return hold;
    last = v;
    const t = c.getTangent(v),
      a = A0.clone().addScaledVector(t, -A0.dot(t)).normalize();
    return (hold = [c.getPoint(v), a, vec3().crossVectors(t, a)]);
  };
  return (u, v) => {
    const [p, a, n] = frame(v),
      x = u * 2 - 1,
      w = width(v),
      soft = Math.min(1, w / 0.07),
      lift = bulge * (1 - x * x) * soft + ridge * Math.max(0, 1 - Math.abs(x) * 2.6) * soft - curl * x * x * w;
    return [p.x + a.x * x * w + n.x * lift, p.y + a.y * x * w + n.y * lift, p.z + a.z * x * w + n.z * lift];
  };
}

/* Разбивка поперек: крупная пластина с фаской и ребром, мелкая - по пяти точкам */
const ACROSS = [0, 0.035, 0.12, 0.24, 0.36, 0.44, 0.5, 0.56, 0.64, 0.76, 0.88, 0.965, 1],
  FEW = [0, 0.14, 0.5, 0.86, 1];

/* Добавить пластину с фаской и кантом в сборщик F. rim - радиус канта, key и rimKey - материалы */
export function addPlate(F, o) {
  const { key = 'plate', rimKey = 'trim', rim = 0.012, thick = 0.018, nv = 14, shade = 1, dark = 0.55, segs = 34, small } = o,
    f = plateSurface(o);
  F.add(
    key,
    sheet(f, {
      us: small ? FEW : ACROSS,
      nv,
      thick,
      out: 'back',
      inner: 0.35,
      shade: (u, v) => shade * mix(dark, 1, step(0, 0.35, v)) * mix(0.72, 1.08, step(0.5, 0.1, Math.abs(u - 0.5))),
    }),
  );
  if (rim) {
    const line = [],
      m = 9;
    for (let i = 0; i <= m; i++) line.push(f(0, i / m));
    if (o.width(1) > 0.01) for (let i = 1; i < 6; i++) line.push(f(i / 6, 1));
    for (let i = o.width(1) > 0.01 ? m : m - 1; i >= 0; i--) line.push(f(1, i / m));
    F.add(rimKey, cord(line, rim, { n: segs, seg: 5 }), 0.95);
  }
  return f;
}
