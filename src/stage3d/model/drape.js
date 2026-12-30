/**
 * Рельеф спины: как далеко назад выступают тело и доспех. По нему плащ ложится сверху, а рюкзак - на плащ.
 */
import { clamp } from '../../core/math.js';
import { T } from '../kit/three.js';

const STEP = 0.04,
  NX = 52,
  NY = 82,
  X0 = -1.04;

/* Самая дальняя точка назад в каждой клетке */
function relief(parts) {
  const a = new Float32Array(NX * NY),
    put = (x, y, z) => {
      const i = Math.round((x - X0) / STEP),
        j = Math.round(y / STEP);
      if (i >= 0 && j >= 0 && i < NX && j < NY && z < a[j * NX + i]) a[j * NX + i] = z;
    };
  const walk = o => {
    if (o.material?.transparent) return;
    if (o.isMesh && !o.isInstancedMesh) {
      const p = placed(o),
        ix = o.geometry.index?.array,
        n = ix ? ix.length : p.length / 3;
      for (let k = 0; k < n; k += 3) {
        const A = (ix ? ix[k] : k) * 3,
          B = (ix ? ix[k + 1] : k + 1) * 3,
          C = (ix ? ix[k + 2] : k + 2) * 3;
        if (p[A + 2] > 0 && p[B + 2] > 0 && p[C + 2] > 0) continue;
        /* Крупный треугольник отмечает все клетки, которые накрывает */
        const s = Math.min(24, Math.ceil(Math.max(gap(p, A, B), gap(p, B, C), gap(p, C, A)) / STEP));
        for (let i = 0; i <= s; i++)
          for (let j = 0; j <= s - i; j++) {
            const e = i / s,
              f = j / s,
              g = 1 - e - f;
            put(p[A] * g + p[B] * e + p[C] * f, p[A + 1] * g + p[B + 1] * e + p[C + 1] * f, p[A + 2] * g + p[B + 2] * e + p[C + 2] * f);
          }
      }
    }
    o.children.forEach(walk);
  };
  for (const o of parts) {
    o.updateMatrixWorld(true);
    walk(o);
  }
  return a;
}

const gap = (p, a, b) => Math.hypot(p[a] - p[b], p[a + 1] - p[b + 1], p[a + 2] - p[b + 2]);

const STILL = new T.Matrix4();

/* Координаты вершин сетки в осях героя. Деталь на своем месте отдает массив без пересчета */
function placed(o) {
  const p = o.geometry.attributes.position;
  return o.matrixWorld.equals(STILL) ? p.array : p.clone().applyMatrix4(o.matrixWorld).array;
}

const look = a => (x, y) => {
  const u = clamp((x - X0) / STEP, 0, NX - 1.001),
    v = clamp(y / STEP, 0, NY - 1.001),
    i = u | 0,
    j = v | 0,
    s = u - i,
    t = v - j,
    k = j * NX + i;
  return (a[k] * (1 - s) + a[k + 1] * s) * (1 - t) + (a[k + NX] * (1 - s) + a[k + NX + 1] * s) * t;
};

/* Возвращает { back(x, y) - спина с доспехом, cloth(x, y) - ткань поверх нее, z отрицательный } */
export function drapeOver(parts) {
  const back = relief(parts);
  let a = back;
  /* Ткань натянута между выступами и ниже выступа уходит внутрь полого */
  const pass = f => {
    const b = new Float32Array(a.length);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) b[j * NX + i] = f(i, j);
    a = b;
  };
  const at = (i, j) => a[clamp(j, 0, NY - 1) * NX + clamp(i, 0, NX - 1)];
  pass((i, j) => Math.min(at(i, j), at(i - 1, j), at(i + 1, j), at(i, j - 1), at(i, j + 1)));
  for (let j = NY - 2; j >= 0; j--)
    for (let i = 0; i < NX; i++) a[j * NX + i] = Math.min(a[j * NX + i], a[(j + 1) * NX + i] + STEP * 0.16);
  for (let i = 1; i < NX; i++) for (let j = 0; j < NY; j++) a[j * NX + i] = Math.min(a[j * NX + i], at(i - 1, j) + STEP * 0.8);
  for (let i = NX - 2; i >= 0; i--) for (let j = 0; j < NY; j++) a[j * NX + i] = Math.min(a[j * NX + i], at(i + 1, j) + STEP * 0.8);
  for (let n = 0; n < 3; n++)
    pass((i, j) => at(i, j) * 0.4 + (at(i - 1, j) + at(i + 1, j) + at(i, j - 1) + at(i, j + 1)) * 0.15);
  return { back: look(back), cloth: look(a) };
}

/* Ниже эмблемы плаща: сюда опускается верх поклажи, которая висит на поясе */
const WAIST = 1.88,
  FOLD = 0.07;

/* Сдвинуть рюкзак назад на толщину плаща под ним. Лямки спереди остаются на месте.
   Поясная поклажа (вся ниже 2,3) опускается под эмблему и ложится на самые выпуклые складки */
export function liftPack(pack, drape) {
  const box = new T.Box3().setFromObject(pack);
  if (box.isEmpty()) return;
  const c = box.getCenter(new T.Vector3()),
    low = box.max.y < 2.3,
    drop = low ? Math.min(0, WAIST - box.max.y) : 0,
    shift = low ? restShift(box, drop, drape) : Math.min(0, drape.cloth(c.x, c.y) - drape.back(c.x, c.y)) - 0.05,
    p = new T.Vector3();
  pack.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh) return;
    const a = o.geometry.attributes.position,
      home = o.matrixWorld.clone().invert();
    for (let i = 0; i < a.count; i++) {
      p.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld);
      p.y += drop;
      p.z += shift * (low ? 1 : clamp((-0.06 - p.z) / 0.16, 0, 1));
      p.applyMatrix4(home).toArray(a.array, i * 3);
    }
    a.needsUpdate = true;
  });
}

/* На сколько отодвинуть поясную поклажу, чтобы ее ближняя к спине сторона лежала на ткани */
function restShift(box, drop, drape) {
  let z = 0;
  for (let i = 0; i <= 6; i++)
    for (const y of [box.min.y, box.max.y]) z = Math.min(z, drape.cloth(box.min.x + ((box.max.x - box.min.x) * i) / 6, y + drop));
  return Math.min(0, z - FOLD - box.max.z);
}
