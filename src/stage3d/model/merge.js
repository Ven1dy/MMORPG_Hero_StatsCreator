/**
 * Слияние деталей: все сетки с одним материалом становятся одной. Заодно скругляет вид граней у выдавленных форм.
 */
import { setLayer } from '../kit/dispose.js';
import { T } from '../kit/three.js';

/* Пометить деталь отдельной: она и все внутри не сливаются. Нужно для частей из userData.tick */
export const keepApart = o => {
  o.userData.apart = true;
  return o;
};

/* Гладкие нормали с весом площади: большие грани остаются плоскими, фаски скругляются.
   Ребра острее angle градусов остаются острыми */
export function softNormals(geometry, angle = 50) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry,
    p = g.attributes.position.array,
    n = new Float32Array(p.length),
    count = p.length / 3,
    face = new Float32Array(count),
    size = new Float32Array(count),
    at = new Array(count),
    near = new Map(),
    limit = Math.cos((angle * Math.PI) / 180),
    grid = x => Math.round(x * 2000) + 65536,
    a = new T.Vector3(),
    b = new T.Vector3();
  for (let i = 0; i < count; i += 3) {
    const k = i * 3;
    a.set(p[k + 3] - p[k], p[k + 4] - p[k + 1], p[k + 5] - p[k + 2]);
    b.set(p[k + 6] - p[k], p[k + 7] - p[k + 1], p[k + 8] - p[k + 2]);
    a.cross(b).toArray(face, i);
    size[i] = a.length() || 1e-12;
    for (let v = i; v < i + 3; v++) {
      const key = (grid(p[v * 3]) * 131072 + grid(p[v * 3 + 1])) * 131072 + grid(p[v * 3 + 2]);
      let list = near.get(key);
      if (!list) near.set(key, (list = []));
      list.push(i);
      at[v] = list;
    }
  }
  for (let v = 0; v < count; v++) {
    const t = v - (v % 3);
    let x = 0,
      y = 0,
      z = 0;
    for (const u of at[v]) {
      const c = (face[t] * face[u] + face[t + 1] * face[u + 1] + face[t + 2] * face[u + 2]) / (size[t] * size[u]);
      if (c >= limit) ((x += face[u]), (y += face[u + 1]), (z += face[u + 2]));
    }
    const l = Math.hypot(x, y, z) || 1;
    n[v * 3] = x / l;
    n[v * 3 + 1] = y / l;
    n[v * 3 + 2] = z / l;
  }
  g.setAttribute('normal', new T.BufferAttribute(n, 3));
  return g;
}

const plain = o =>
  o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !Array.isArray(o.material) && !o.material.transparent && !o.userData.fx;

/* Слить детали группы по материалам. Возвращает новую группу: слитые сетки и отдельные детали на своих местах.
   Выдавленные формы (ExtrudeGeometry) получают мягкие фаски; отказ: mesh.userData.sharp = true */
export function mergeByMaterial(group) {
  const out = new T.Group(),
    sets = new Map(),
    apart = [];
  group.updateMatrixWorld(true);
  const home = group.matrixWorld.clone().invert();
  (function walk(o) {
    if (!o.visible) return;
    if (o.userData.apart || ((o.isMesh || o.isSprite || o.isPoints || o.isLine) && !plain(o))) return void apart.push(o);
    if (o.isMesh) sets.has(o.material) ? sets.get(o.material).push(o) : sets.set(o.material, [o]);
    o.children.forEach(walk);
  })(group);
  /* Анимация двигает деталь относительно ее места, поэтому место переезжает в обертку */
  for (const o of apart) {
    const holder = new T.Group();
    holder.matrixAutoUpdate = false;
    holder.matrix.multiplyMatrices(home, o.matrixWorld).multiply(o.matrix.clone().invert());
    out.add(holder.add(o));
  }
  for (const [m, list] of sets) out.add(new T.Mesh(mergeMeshes(list, home, m), m));
  out.userData = { ...group.userData };
  return setLayer(out, 1);
}

const STILL = new T.Matrix4();

/* Числа лежат подряд по три: массив можно копировать целиком */
const flat = x => x.array instanceof Float32Array && !x.isInterleavedBufferAttribute && x.array.length === x.count * 3;

/* Детали с единичной матрицей копируются без пересчета вершин */
function mergeMeshes(list, home, material) {
  const parts = list.map(o => {
      const soft = o.geometry.type === 'ExtrudeGeometry' && !o.userData.sharp,
        g = soft ? softNormals(o.geometry) : o.geometry;
      if (!g.attributes.normal) g.computeVertexNormals();
      return { g, m: new T.Matrix4().multiplyMatrices(home, o.matrixWorld) };
    }),
    count = parts.reduce((s, x) => s + x.g.attributes.position.count, 0),
    tris = parts.reduce((s, x) => s + (x.g.index?.count ?? x.g.attributes.position.count), 0),
    pos = new Float32Array(count * 3),
    nor = new Float32Array(count * 3),
    /* Цвет вершин и UV нужны не всем: пустой цвет - белый */
    color = material.vertexColors && new Float32Array(count * 3).fill(1),
    uv = (material.map || material.alphaMap) && new Float32Array(count * 2),
    ix = new Uint32Array(tris),
    v = new T.Vector3(),
    nm = new T.Matrix3();
  let a = 0,
    b = 0;
  for (const { g, m } of parts) {
    const { position: p, normal: n } = g.attributes,
      flip = m.determinant() < 0,
      size = g.index?.count ?? p.count;
    if (m.equals(STILL) && flat(p) && flat(n)) {
      pos.set(p.array, a * 3);
      nor.set(n.array, a * 3);
      for (let i = a * 3; i < (a + n.count) * 3; i += 3) {
        const l = Math.hypot(nor[i], nor[i + 1], nor[i + 2]);
        if (l > 0 && Math.abs(l - 1) > 1e-3) ((nor[i] /= l), (nor[i + 1] /= l), (nor[i + 2] /= l));
      }
    } else {
      nm.getNormalMatrix(m);
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(m).toArray(pos, (a + i) * 3);
        v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize().toArray(nor, (a + i) * 3);
      }
    }
    if (color && g.attributes.color) color.set(g.attributes.color.array, a * 3);
    if (uv && g.attributes.uv) uv.set(g.attributes.uv.array, a * 2);
    const from = g.index?.array;
    for (let i = 0; i < size; i++) {
      const j = flip ? i - (i % 3) + 2 - (i % 3) : i;
      ix[b + i] = a + (from ? from[j] : j);
    }
    a += p.count;
    b += size;
  }
  const g = new T.BufferGeometry(),
    set = (k, x, n) => x && g.setAttribute(k, new T.BufferAttribute(x, n));
  set('position', pos, 3);
  set('normal', nor, 3);
  set('color', color, 3);
  set('uv', uv, 2);
  g.setIndex(new T.BufferAttribute(ix, 1));
  return g;
}
