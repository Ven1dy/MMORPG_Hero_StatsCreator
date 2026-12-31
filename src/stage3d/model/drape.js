/**
 * Рельеф спины: как далеко назад выступают тело и доспех. По нему плащ ложится сверху, а рюкзак - на плащ.
 */
import { clamp } from '../../core/math.js';
import { T } from '../kit/three.js';

const STEP = 0.04,
  NX = 52,
  NY = 82,
  X0 = -1.04;

/* Сколько вершин треугольников обрабатывается за шаг */
const PORTION = 24576;

/* Самая дальняя точка назад в каждой клетке */
function* relief(parts) {
  const a = new Float32Array(NX * NY);
  function* walk(o) {
    if (o.material?.transparent) return;
    if (o.isMesh && !o.isInstancedMesh) {
      const p = placed(o),
        ix = o.geometry.index?.array,
        n = ix ? ix.length : p.length / 3;
      for (let k = 0; k < n; k += PORTION) {
        press(a, p, ix, k, Math.min(n, k + PORTION));
        yield;
      }
    }
    for (const x of o.children) yield* walk(x);
  }
  for (const o of parts) {
    o.updateMatrixWorld(true);
    yield* walk(o);
  }
  return a;
}

/* Отпечатать в клетках a треугольники с вершинами p, от from до to. ix - номера вершин, без них вершины идут подряд */
function press(a, p, ix, from, to) {
  for (let k = from; k < to; k += 3) {
    const A = (ix ? ix[k] : k) * 3,
      B = (ix ? ix[k + 1] : k + 1) * 3,
      C = (ix ? ix[k + 2] : k + 2) * 3,
      az = p[A + 2],
      bz = p[B + 2],
      cz = p[C + 2];
    if (az > 0 && bz > 0 && cz > 0) continue;
    const ax = p[A],
      ay = p[A + 1],
      bx = p[B],
      by = p[B + 1],
      cx = p[C],
      cy = p[C + 1],
      /* Крупный треугольник отмечает все клетки, которые накрывает */
      s = Math.min(24, Math.ceil(Math.sqrt(Math.max(gap(ax - bx, ay - by, az - bz), gap(bx - cx, by - cy, bz - cz), gap(cx - ax, cy - ay, cz - az))) / STEP));
    for (let i = 0; i <= s; i++)
      for (let j = 0; j <= s - i; j++) {
        const e = i / s,
          f = j / s,
          g = 1 - e - f,
          z = az * g + bz * e + cz * f;
        /* Спереди плаща нет: клетки хранят только z меньше нуля */
        if (!(z < 0)) continue;
        const u = Math.round((ax * g + bx * e + cx * f - X0) / STEP),
          v = Math.round((ay * g + by * e + cy * f) / STEP);
        if (u >= 0 && v >= 0 && u < NX && v < NY && z < a[v * NX + u]) a[v * NX + u] = z;
      }
  }
}

const gap = (x, y, z) => x * x + y * y + z * z;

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

/* Генератор: на герое больше ста тысяч вершин. Итог - { back(x, y) - спина с доспехом, cloth(x, y) - ткань поверх нее,
   z отрицательный } */
export function* drapeOver(parts) {
  const back = yield* relief(parts);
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
