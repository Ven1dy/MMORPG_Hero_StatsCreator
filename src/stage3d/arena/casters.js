/**
 * Слепки бойца для служебных проходов: вместо сотни деталей карта теней и проход глубины рисуют по одной сетке.
 */
import { SHADOW, SOLID } from './layers.js';
import { T } from '../kit/three.js';

/* Шаг сетки, к которой притягиваются вершины тени, в единицах сцены. Меньше запаса normalBias из lights.js */
const CELL = 0.018;

/* Слепки не видны: материал нужен только картам теней, чтобы узнать сторону граней */
const MATERIAL = new T.MeshBasicMaterial({ side: T.DoubleSide });

/* Сколько вершин или граней обрабатывается между паузами */
const PORTION = 3072;

const STILL = new T.Matrix4(),
  M = new T.Matrix4(),
  P = new T.Vector3();

/* Набор вершин без повторов: вершины одной клетки и одной кости становятся одной, пропавшие грани отбрасываются */
function makeCloud(skinned) {
  const cells = new Map(),
    faces = new Set(),
    pos = [],
    bone = [],
    weight = [],
    index = [],
    grid = v => Math.round(v / CELL) + 1024;
  function vertex(g, i, m) {
    P.fromBufferAttribute(g.attributes.position, i).applyMatrix4(m);
    const { skinIndex: ix, skinWeight: w } = g.attributes,
      key = ((grid(P.x) * 2048 + grid(P.y)) * 2048 + grid(P.z)) * 64 + (skinned ? ix.array[i * 4] : 0);
    let n = cells.get(key);
    if (n !== undefined) return n;
    cells.set(key, (n = pos.length / 3));
    pos.push(P.x, P.y, P.z);
    if (skinned)
      for (let k = i * 4; k < i * 4 + 4; k++) {
        bone.push(ix.array[k]);
        weight.push(w.array[k]);
      }
    return n;
  }
  return {
    /* Генератор: останавливается после каждой порции, чтобы вызвавший мог сделать паузу */
    *add(g, m) {
      const all = g.attributes.position.count,
        size = g.index?.count ?? all,
        to = new Int32Array(all);
      for (let i = 0; i < all; i++) {
        if (i % PORTION === PORTION - 1) yield;
        to[i] = vertex(g, i, m);
      }
      for (let i = 0; i + 2 < size; i += 3) {
        if (i % PORTION === 0) yield;
        const [a, b, c] = [0, 1, 2].map(j => to[g.index ? g.index.array[i + j] : i + j]);
        if (a === b || b === c || a === c) continue;
        const low = Math.min(a, b, c),
          high = Math.max(a, b, c),
          key = (low * 131072 + (a + b + c - low - high)) * 131072 + high;
        if (faces.has(key)) continue;
        faces.add(key);
        index.push(a, b, c);
      }
    },
    geometry() {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      if (skinned) {
        g.setAttribute('skinIndex', new T.Uint8BufferAttribute(bone, 4));
        g.setAttribute('skinWeight', new T.Float32BufferAttribute(weight, 4));
      }
      g.setIndex(index);
      return g;
    },
  };
}

function hidden(mesh, layer) {
  mesh.layers.set(layer);
  mesh.castShadow = layer === SHADOW;
  mesh.frustumCulled = false;
  mesh.userData.caster = true;
  return mesh;
}

/* Точная копия: у прохода глубины вершины обязаны совпасть с основным проходом */
function exact(list) {
  const g = new T.BufferGeometry(),
    sum = f => list.reduce((s, o) => s + f(o.geometry), 0),
    count = sum(x => x.attributes.position.count),
    index = new Uint32Array(sum(x => x.index?.count ?? x.attributes.position.count)),
    to = { position: new Float32Array(count * 3), skinIndex: new Uint8Array(count * 4), skinWeight: new Float32Array(count * 4) };
  let at = 0,
    n = 0;
  for (const { geometry: x } of list) {
    for (const k in to) to[k].set(x.attributes[k].array, at * x.attributes[k].itemSize);
    const many = x.index?.count ?? x.attributes.position.count;
    for (let i = 0; i < many; i++) index[n++] = at + (x.index ? x.index.array[i] : i);
    at += x.attributes.position.count;
  }
  for (const k in to) g.setAttribute(k, new T.BufferAttribute(to[k], k === 'position' ? 3 : 4));
  return g.setIndex(new T.BufferAttribute(index, 1));
}

const skinnedMesh = (g, like, layer) => {
  const o = hidden(new T.SkinnedMesh(g, MATERIAL), layer);
  o.bind(like.skeleton, STILL);
  return o;
};

/* Герой: слепок для теней и слепок сплошных деталей. isSolid(материал) - годится ли деталь для прохода глубины.
   rest - пауза между деталями: на герое больше ста тысяч вершин */
export async function castFigure(figure, isSolid, rest) {
  const list = [],
    cloud = makeCloud(true);
  figure.traverse(o => {
    if (!o.isMesh || !o.castShadow || o.userData.caster) return;
    if (o.isSkinnedMesh && !o.material.alphaTest) list.push(o);
    else o.layers.enable(SHADOW);
  });
  for (const o of list) {
    for (const _ of cloud.add(o.geometry, STILL)) await rest();
  }
  if (!list.length) return;
  const solid = list.filter(o => isSolid(o.material));
  figure.add(skinnedMesh(cloud.geometry(), list[0], SHADOW));
  await rest();
  if (solid.length) figure.add(skinnedMesh(exact(solid), list[0], SOLID));
}

/* Предмет или крыло: слепок в осях root. skip - часть, которую показывают не всегда, rest - пауза между порциями */
export async function castPart(root, { all = false, skip, rest } = {}) {
  const cloud = makeCloud(false),
    list = [];
  root.updateMatrixWorld(true);
  const home = root.matrixWorld.clone().invert(),
    m = new T.Matrix4();
  (function walk(o) {
    if (!o.visible || o === skip || o.userData.fx) return;
    if (o.isMesh && (all || o.castShadow) && !o.isSkinnedMesh) {
      M.multiplyMatrices(home, o.matrixWorld);
      if (!o.isInstancedMesh) list.push([o.geometry, M.clone()]);
      else
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, m);
          list.push([o.geometry, m.clone().premultiply(M)]);
        }
    }
    o.children.forEach(walk);
  })(root);
  for (const [g, at] of list) for (const _ of cloud.add(g, at)) await rest();
  root.add(hidden(new T.Mesh(cloud.geometry(), MATERIAL), SHADOW));
}
