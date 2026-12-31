/**
 * Затенение в щелях: сколько неба видит каждая точка героя. Считается один раз при сборке и хранится в вершинах.
 * Снимки глубины с 24 сторон делает shade-shoot.js, здесь с ними сравнивается каждая вершина.
 */
import { depthReady } from './shade-depth.js';
import { COLS, TILE, VIEW, rest, shoot } from './shade-shoot.js';
import { T } from '../kit/three.js';

/* Вершин за один заход */
const CHUNK = 500;

/* Доля закрытого неба в атрибут dark: 0 - открыто, 1 - глухая щель. Каждые CHUNK вершин отдает управление */
function* shadeMesh(mesh, { data, views }) {
  const g = mesh.geometry,
    { position: p, normal: n } = g.attributes,
    m = mesh.matrixWorld.elements,
    k = new T.Matrix3().getNormalMatrix(mesh.matrixWorld).elements,
    dark = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    if (i % CHUNK === CHUNK - 1) yield;
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      a = n.getX(i),
      b = n.getY(i),
      c = n.getZ(i),
      nx = k[0] * a + k[3] * b + k[6] * c,
      ny = k[1] * a + k[4] * b + k[7] * c,
      nz = k[2] * a + k[5] * b + k[8] * c,
      l = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1),
      s = l * 0.012;
    dark[i] =
      1 -
      openSky(
        m[0] * x + m[4] * y + m[8] * z + m[12] + nx * s,
        m[1] * x + m[5] * y + m[9] * z + m[13] + ny * s,
        m[2] * x + m[6] * y + m[10] * z + m[14] + nz * s,
        nx * l,
        ny * l,
        nz * l,
        data,
        views,
      );
  }
  g.setAttribute('dark', new T.BufferAttribute(dark, 1));
}

/* Какая доля неба видна из точки с нормалью n */
function openSky(px, py, pz, nx, ny, nz, data, v) {
  let open = 0,
    all = 1e-4;
  for (let k = 0; k < v.length; k += VIEW) {
    const c = nx * v[k] + ny * v[k + 1] + nz * v[k + 2];
    if (c <= 0.02) continue;
    all += c;
    const x = v[k + 3] * px + v[k + 4] * py + v[k + 5] * pz + v[k + 6],
      y = v[k + 7] * px + v[k + 8] * py + v[k + 9] * pz + v[k + 10];
    if (x < 0 || y < 0 || x >= TILE || y >= TILE) {
      open += c;
      continue;
    }
    const o = ((v[k + 16] + (y | 0)) * TILE * COLS + v[k + 15] + (x | 0)) * 4,
      z = v[k + 11] * px + v[k + 12] * py + v[k + 13] * pz + v[k + 14];
    if (data[o] * 255 + data[o + 1] > z * 65025) open += c;
  }
  return open / all;
}

/* Затенить всего героя порциями по 10 мс между кадрами. gone() - герой больше не нужен, работу можно бросить */
export async function bakeShade(renderer, hero, gone) {
  await depthReady();
  const shot = await shoot(renderer, hero),
    list = [];
  hero.updateMatrixWorld(true);
  hero.traverse(o => {
    if (o.isMesh && !o.isInstancedMesh && !o.material.transparent && o.geometry.attributes.normal) list.push(o);
  });
  let t = performance.now();
  for (const o of list)
    for (const _ of shadeMesh(o, shot)) {
      if (performance.now() - t < 10) continue;
      if (gone?.()) return;
      await rest();
      t = performance.now();
    }
}
