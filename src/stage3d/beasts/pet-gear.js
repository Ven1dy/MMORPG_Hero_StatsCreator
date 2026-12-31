/**
 * Снаряжение питомца: ошейник, камень в оправе, пластина по форме тела, шип. Цвета берутся из материалов качества k.
 */
import { T } from '../kit/three.js';
import { hit, normalAt } from './pet-forms.js';
import { aim, facet, glow, paint, raw } from './pet-mesh.js';

/* Обычный цвет держим ниже единицы: выше начинается свечение */
const list = (c, s = 1) => [c.r * s, c.g * s, c.b * s].map(v => Math.min(0.96, v));

/* Краски снаряжения: [цвет, свойства поверхности] */
export function gearPaints(k) {
  const lift = k.q ? 1 : 1.5,
    c = new T.Color(k.c);
  return {
    trim: [list(k.trim.color), [k.trim.roughness + 0.04, k.trim.metalness, -0.35, 0]],
    steel: [list(k.steel.color), [k.steel.roughness + 0.08, k.steel.metalness, -0.45, 0]],
    dark: [list(k.steel.color, 0.4), [k.steel.roughness + 0.12, k.steel.metalness, -0.5, 0]],
    strap: [list(k.wrap.color, lift), [0.62, 0.05, -0.4, 0]],
    gem: [k.glow ? glow(k.c, 0.28 + k.glow * 0.12) : list(c, 0.7), [0.12, 0.55, 0, 0]],
    lit: [glow(k.c, k.g > 2 ? 2.4 : 1.3), [0.4, 0, 0, 0]],
  };
}

export const part = (geo, [color, skin]) => paint(geo, color, skin);

const norm = v => {
  const l = Math.hypot(...v) || 1;
  return v.map(x => x / l);
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/* Место на шее: точка кожи под углом a вокруг оси ax. a = PI / 2 - перед (горло) */
export const around = (f, c, ax, reach = 0.6) => {
  const up = norm(ax),
    e2 = norm(cross([1, 0, 0], up)),
    e1 = [1, 0, 0];
  return (a, along = 0, off = 0) => {
    const out = e1.map((v, i) => v * Math.cos(a) + e2[i] * Math.sin(a)),
      from = c.map((v, i) => v + up[i] * along + out[i] * reach),
      p = hit(
        f,
        from,
        out.map(v => -v),
        reach,
      );
    return { p: p.map((v, i) => v + out[i] * off), out };
  };
};

/* Лента вокруг шеи шириной w: облегает тело, off - высота над кожей */
export function band(place, w, off = 0.02, bulge = 0.012, seg = 20, from = 0) {
  const pos = [],
    ix = [],
    rows = [[-0.5, -0.008], [-0.5, off], [0, off + bulge], [0.5, off], [0.5, -0.008]];
  for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * Math.PI * 2 + from;
    for (const [s, h] of rows) pos.push(...place(a, s * w, h).p);
  }
  for (let i = 0; i < seg; i++)
    for (let j = 0; j < 4; j++) {
      const q = i * 5 + j;
      ix.push(q, q + 1, q + 5, q + 1, q + 6, q + 5);
    }
  return outward(raw(pos, ix), place(0, 0, -0.1).p, place(Math.PI, 0, -0.1).p);
}

/* Развернуть грани наружу от середины между a и b */
function outward(g, a, b) {
  const c = a.map((v, i) => (v + b[i]) / 2),
    p = g.attributes.position,
    n = g.attributes.normal;
  let s = 0;
  for (let i = 0; i < p.count; i++)
    s += (p.getX(i) - c[0]) * n.getX(i) + (p.getY(i) - c[1]) * n.getY(i) + (p.getZ(i) - c[2]) * n.getZ(i);
  if (s < 0) {
    g.index.array.reverse();
    g.computeVertexNormals();
  }
  return g;
}

/* Камень в оправе: at - место, dir - куда смотрит */
export function jewel(P, at, dir, r, sides = 6, tall = 1.15) {
  const g = new T.LatheGeometry(
    [[0, -0.5], [1, 0], [0.62, 0.42], [0, 0.5]].map(a => new T.Vector2(...a)),
    sides,
  );
  g.rotateX(Math.PI / 2);
  return [
    part(aim(facet(g), at, dir, [r, r * tall, r]), P.gem),
    part(aim(new T.TorusGeometry(1.08, 0.24, 5, 12), at, dir, [r, r * tall, r]), P.trim),
  ];
}

/* Шип от точки at вдоль dir */
export const spike = (m, at, dir, len, r, sides = 5) => {
  const g = new T.ConeGeometry(r, len, sides, 1);
  g.rotateX(Math.PI / 2);
  g.translate(0, 0, len * 0.42);
  return part(aim(facet(g), at, dir), m);
};

/* Пластина по форме тела: ray(u, v) -> [откуда, куда, предел], контур edge(a) -> [u, v].
   Возвращает [полотно, кант, точка(u, v, высота)] */
export function plate(P, f, ray, edge, { off = 0.03, dome = 0.02, seg = 16, m = P.steel, rim = 0.013 } = {}) {
  const at = (u, v, h = off) => {
      const [from, dir, far] = ray(u, v),
        p = hit(f, from, dir, far),
        n = normalAt(f, p);
      return { p: p.map((x, i) => x + n[i] * h), n };
    },
    pos = [],
    ix = [],
    rings = [0, 0.45, 0.8, 1],
    line = [];
  let mid = [0, 0];
  for (let i = 0; i < seg; i++) mid = mid.map((v, q) => v + edge((i / seg) * Math.PI * 2)[q] / seg);
  for (const r of rings)
    for (let i = 0; i < seg; i++) {
      const e = edge((i / seg) * Math.PI * 2),
        q = at(mid[0] + (e[0] - mid[0]) * r, mid[1] + (e[1] - mid[1]) * r, off + dome * (1 - r * r));
      pos.push(...q.p);
      if (r === 1) line.push(new T.Vector3(...q.p));
    }
  for (let r = 0; r < 3; r++)
    for (let i = 0; i < seg; i++) {
      const a = r * seg + i,
        b = r * seg + ((i + 1) % seg);
      ix.push(a, a + seg, b, b, a + seg, b + seg);
    }
  const n = at(...mid).n,
    face = raw(pos, ix),
    q = face.attributes.normal;
  let s = 0;
  for (let i = seg; i < q.count; i++) s += q.getX(i) * n[0] + q.getY(i) * n[1] + q.getZ(i) * n[2];
  if (s < 0) {
    face.index.array.reverse();
    face.computeVertexNormals();
  }
  const border = new T.TubeGeometry(new T.CatmullRomCurve3(line, true), seg, rim, 4, true);
  return [[part(face, m), part(border, P.trim)], at];
}

/* Светящаяся черта по точкам */
export const rune = (P, points, r = 0.007) =>
  part(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)), false, 'catmullrom', 0.1), points.length * 2, r, 4), P.lit);
