/**
 * Сборщик слота: детали одного материала сливаются в одну форму, парящие кристаллы остаются отдельно.
 */
import { T } from '../../kit/three.js';
import { TIERS } from '../tiers.js';

/* Накопитель деталей качества q. add(материал, форма, яркость) - неподвижная деталь,
   float(форма, место, наклон, move(сетка, время)) - парящая. done() - готовые формы слота */
export function forge(q) {
  const bins = new Map(),
    floats = [];
  return {
    mats: { q, rich: TIERS[q].rich },
    add(key, g, shade = 1) {
      if (!bins.has(key)) bins.set(key, []);
      bins.get(key).push([g, shade]);
      return g;
    },
    float: (geometry, at, turn, move) => floats.push({ geometry, at, turn, move }),
    done: () => ({ parts: [...bins].map(([key, list]) => [key, weld(list)]), floats }),
  };
}

/* Склеить формы вместе с индексом и цветом вершин */
function weld(list) {
  let nv = 0,
    ni = 0;
  for (const [g] of list) {
    nv += g.attributes.position.count;
    ni += g.index ? g.index.count : g.attributes.position.count;
  }
  const p = new Float32Array(nv * 3),
    n = new Float32Array(nv * 3),
    c = new Float32Array(nv * 3),
    uv = new Float32Array(nv * 2),
    ix = new Uint32Array(ni);
  let v = 0,
    i = 0;
  for (const [g, shade] of list) {
    const a = g.attributes,
      count = a.position.count;
    p.set(a.position.array, v * 3);
    n.set(a.normal.array, v * 3);
    if (a.uv) uv.set(a.uv.array, v * 2);
    if (a.color) c.set(a.color.array, v * 3);
    else c.fill(shade, v * 3, (v + count) * 3);
    const x = g.index?.array;
    for (let k = 0, m = x ? x.length : count; k < m; k++) ix[i++] = (x ? x[k] : k) + v;
    v += count;
  }
  const g = new T.BufferGeometry(),
    set = (k, x, size) => g.setAttribute(k, new T.BufferAttribute(x, size));
  set('position', p, 3);
  set('normal', n, 3);
  set('uv', uv, 2);
  set('color', c, 3);
  g.setIndex(new T.BufferAttribute(ix, 1));
  return g;
}
