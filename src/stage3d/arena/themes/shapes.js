/**
 * Формы деталей арены: лед, камень, печи, цепи. Основание каждой в нуле, +y вверх. Формы леса: forest-shapes.js.
 */
import { forestShapes } from './forest-shapes.js';
import { seeded } from './places.js';
import { joinGeometry } from '../join.js';
import { T } from '../../kit/three.js';

const move = (x, y, z, turn = 0, tilt = 0, size = [1, 1, 1]) =>
  new T.Matrix4().compose(
    new T.Vector3(x, y, z),
    new T.Quaternion().setFromEuler(new T.Euler(0, turn, tilt)),
    new T.Vector3(...size),
  );

/* Сложить форму из частей [форма, x, y, z, поворот, наклон, размер] */
export function assemble(list) {
  const g = joinGeometry(list.map(([g, ...at]) => ({ g, m: move(...at) })));
  list.forEach(([g]) => g.dispose());
  return g;
}

/* Сдвинуть вершины случайно, но одинаково в совпадающих точках: грани не расходятся */
export function crumple(g, seed, power) {
  const p = g.attributes.position,
    seen = new Map(),
    r = seeded(seed);
  for (let i = 0; i < p.count; i++) {
    const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 500)).join();
    if (!seen.has(k)) seen.set(k, [r(power, -power), r(power, -power), r(power, -power)]);
    const [x, y, z] = seen.get(k);
    p.setXYZ(i, p.getX(i) + x, p.getY(i) + y, p.getZ(i) + z);
  }
  g.computeVertexNormals();
  return g;
}

const box = (w, h, d) => new T.BoxGeometry(w, h, d);

/* Ледяной столб: шестигранник, расширенный к полу и к своду, у основания наплывы */
function icePillar() {
  const g = new T.CylinderGeometry(0.62, 0.62, 11, 7, 8),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 5.5,
      k = 1 + 0.95 * Math.abs(y) ** 3;
    p.setXYZ(i, p.getX(i) * k, p.getY(i) + 5.4, p.getZ(i) * k);
  }
  return crumple(g, 4, 0.11);
}

/* Кристалл высотой 1: граненый ствол и скошенная вершина */
function shard() {
  const g = new T.CylinderGeometry(0.62, 0.9, 0.7, 6, 1);
  return assemble([
    [g, 0, 0.35, 0],
    [new T.CylinderGeometry(0, 0.62, 0.3, 6, 1).translate(0.12, 0, 0), -0.12, 0.85, 0],
  ]);
}

/* Сугроб: пологий холм с неровным краем */
const drift = () => crumple(new T.SphereGeometry(1, 26, 9, 0, 7, 0, Math.PI / 2), 12, 0.07);

/* Опора кузницы: ступенчатое основание, ствол из блоков с выступами и железные скобы */
const buttress = () =>
  assemble([
    [box(1.9, 0.5, 1.7), 0, 0.25, 0],
    [box(1.6, 0.3, 1.45), 0, 0.65, 0],
    ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => [box(i % 2 ? 1.22 : 1.3, 1.16, i % 2 ? 1.18 : 1.1), 0, 1.4 + i * 1.2, 0]),
    [box(1.5, 0.16, 1.4), 0, 2.5, 0],
    [box(1.5, 0.16, 1.4), 0, 6.2, 0],
  ]);

/* Печь: ниша с полукруглым сводом из клиньев, полка и козырек */
function oven() {
  const list = [
    [box(5.4, 0.5, 2.2), 0, 0.25, 0],
    [box(1.1, 2.1, 1.7), -2, 1.5, 0],
    [box(1.1, 2.1, 1.7), 2, 1.5, 0],
    [box(5.6, 0.35, 2), 0, 4.75, 0.05],
    [box(4.4, 4.2, 0.4), 0, 2.4, -0.9],
    [box(3.2, 4.6, 1.3), 0, 7.1, -0.2],
  ];
  for (let i = 0; i < 9; i++) {
    const a = (Math.PI * (i + 0.5)) / 9;
    list.push([box(0.78, 0.98, 1.75), Math.cos(a) * 1.98, 2.5 + Math.sin(a) * 1.98, 0, 0, a - Math.PI / 2]);
  }
  return assemble(list);
}

/* Закопченная стенка внутри печи */
const niche = () => new T.PlaneGeometry(3.1, 4).translate(0, 2, 0);

const coals = () => crumple(new T.IcosahedronGeometry(1, 2), 6, 0.16);

/* Наковальня на колоде */
const anvil = () =>
  assemble([
    [new T.CylinderGeometry(0.5, 0.56, 0.8, 10), 0, 0.4, 0],
    [box(0.8, 0.14, 0.52), 0, 0.87, 0],
    [box(0.44, 0.3, 0.32), 0, 1.06, 0],
    [box(1.15, 0.26, 0.46), 0.05, 1.32, 0],
    [new T.ConeGeometry(0.2, 0.7, 8), -0.86, 1.34, 0, 0, Math.PI / 2],
  ]);

const link = () => new T.TorusGeometry(0.12, 0.034, 5, 10).scale(0.8, 1.6, 1);

/* Штабель заготовок */
const ingot = () =>
  assemble([
    [box(0.7, 0.16, 0.24), 0, 0.08, -0.15],
    [box(0.7, 0.16, 0.24), 0.03, 0.08, 0.15],
    [box(0.7, 0.16, 0.24), 0, 0.25, 0, 0.35],
  ]);

const SHAPES = { icePillar, shard, drift, buttress, oven, niche, coals, anvil, link, ingot, ...forestShapes };

export const shapeOf = name => SHAPES[name]();
