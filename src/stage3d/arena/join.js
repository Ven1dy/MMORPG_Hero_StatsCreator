/**
 * Слияние неподвижных деталей: сетки с одинаковым материалом становятся одной, вызовов рисования меньше в несколько раз.
 */
import { leafGeometry } from '../kit/feather.js';
import { T } from '../kit/three.js';

/* Материалы с одинаковыми числами считаются одним: оружие и зал создают их заново для каждой детали */
const keyOf = m =>
  m.isMeshStandardMaterial && !Object.hasOwn(m, 'onBeforeCompile')
    ? [
        m.type, m.color.getHex(), m.metalness, m.roughness, m.envMapIntensity, m.side, m.flatShading, m.fog, m.alphaTest,
        m.emissive.getHex(), m.emissiveIntensity, m.bumpScale, m.clearcoat,
        ...['map', 'bumpMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap', 'alphaMap'].map(k => m[k]?.uuid),
      ].join('|')
    : m.uuid;

const plain = o =>
  o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !o.children.length && !Array.isArray(o.material) && !o.material.transparent;

/* Перенести вершины g по матрице m в общие массивы начиная с вершины at */
function place(g, m, to, at) {
  const { position: p, normal: n, uv, color } = g.attributes,
    turn = new T.Matrix3().getNormalMatrix(m),
    v = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).applyMatrix4(m).toArray(to.position, (at + i) * 3);
    if (n) v.fromBufferAttribute(n, i).applyMatrix3(turn).normalize().toArray(to.normal, (at + i) * 3);
    if (to.uv && uv) ((to.uv[(at + i) * 2] = uv.getX(i)), (to.uv[(at + i) * 2 + 1] = uv.getY(i)));
    if (to.color && color) v.fromBufferAttribute(color, i).toArray(to.color, (at + i) * 3);
  }
}

/* Одна форма из списка { g, m }: m - место формы */
export function joinGeometry(list, vertexColors = false) {
  const count = list.reduce((s, { g }) => s + g.attributes.position.count, 0),
    size = list.reduce((s, { g }) => s + (g.index?.count ?? g.attributes.position.count), 0),
    to = {
      position: new Float32Array(count * 3),
      normal: new Float32Array(count * 3),
      uv: new Float32Array(count * 2),
      color: vertexColors && new Float32Array(count * 3).fill(1),
    },
    index = new Uint32Array(size),
    out = new T.BufferGeometry();
  let at = 0,
    n = 0;
  for (const { g, m } of list) {
    const many = g.index?.count ?? g.attributes.position.count,
      flip = m.determinant() < 0;
    if (!g.attributes.normal) g.computeVertexNormals();
    place(g, m, to, at);
    /* Зеркальная матрица меняет обход вершин: порядок в каждой тройке обратный */
    for (let i = 0; i < many; i++) {
      const j = flip ? i - (i % 3) + 2 - (i % 3) : i;
      index[n + i] = at + (g.index ? g.index.getX(j) : j);
    }
    at += g.attributes.position.count;
    n += many;
  }
  for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3]])
    if (to[k]) out.setAttribute(k, new T.BufferAttribute(to[k], s));
  out.setIndex(new T.BufferAttribute(index, 1));
  return out;
}

/* Слить детали группы root. apart(деталь) - true, если ее двигает анимация: такие остаются как есть */
export function joinStill(root, apart = () => false) {
  const sets = new Map();
  root.updateMatrixWorld(true);
  const home = root.matrixWorld.clone().invert();
  (function walk(o) {
    if (!o.visible || (o !== root && apart(o))) return;
    if (o !== root && plain(o)) {
      const k = `${keyOf(o.material)}|${o.castShadow}|${o.receiveShadow}|${o.renderOrder}|${o.layers.mask}`;
      if (!sets.has(k)) sets.set(k, []);
      sets.get(k).push(o);
    }
    o.children.forEach(walk);
  })(root);
  for (const list of sets.values()) {
    if (list.length < 2) continue;
    const [first] = list,
      x = new T.Mesh(
        joinGeometry(
          list.map(o => ({ g: o.geometry, m: new T.Matrix4().multiplyMatrices(home, o.matrixWorld) })),
          first.material.vertexColors,
        ),
        first.material,
      );
    x.layers.mask = first.layers.mask;
    for (const k of ['castShadow', 'receiveShadow', 'renderOrder']) x[k] = first[k];
    for (const o of list) {
      o.removeFromParent();
      if (o.geometry !== leafGeometry) o.geometry.dispose();
      if (o.material !== first.material) o.material.dispose();
    }
    root.add(x);
  }
}

/* Какие детали двигают функции ticks: место каждой сравнивается в две разные секунды */
export function movingParts(root, ticks) {
  const seen = new Map(),
    moving = new Set();
  if (!ticks?.length) return moving;
  for (const t of [3, 5.7]) {
    ticks.forEach(f => f(t, 0));
    root.traverse(o => {
      if (o === root) return;
      o.updateMatrix();
      const now = o.matrix.elements.join() + o.visible + (o.geometry?.attributes.position.version ?? 0);
      if (seen.has(o) && seen.get(o) !== now) moving.add(o);
      seen.set(o, now);
    });
  }
  return moving;
}
