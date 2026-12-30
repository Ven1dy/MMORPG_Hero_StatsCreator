/**
 * Тело героя под доспехом: темная стеганая куртка, штаны, перчатки, сапоги и голова в подшлемнике.
 */
import { handShape } from './body-hands.js';
import { bootShape, headShape, legsShape, torsoShape } from './body-torso.js';
import { settleGeometry } from './proportion.js';
import { wearable } from './materials.js';
import { addMesh } from '../kit/shapes.js';
import { T } from '../kit/three.js';

/* Цвета класса: куртка, штаны, кожа */
const COLORS = {
  w: ['#2d2522', '#241f1e', '#2a1f18'],
  a: ['#262b22', '#25241e', '#2b2118'],
  m: ['#232538', '#1d1e2c', '#241f26'],
};

/* Лепка занимает десятки миллисекунд, а форма зависит только от класса: второй раз берем готовую */
const cache = {};

const shaped = (key, make) => (cache[key] ??= settleGeometry(make()));

/* Части тела класса: [поверхность, форма]. Каждая лепится отдельным вызовом */
const partsOf = cls => [
  ['jacket', () => shaped('torso', torsoShape)],
  ['trousers', () => shaped('legs', legsShape)],
  ['hood', () => shaped('head', headShape)],
  ...['r', 'l'].flatMap(s => [
    ['hide', () => shaped('boot' + s, () => bootShape(s))],
    ['hide', () => shaped('hand' + cls + s, () => handShape(cls, s))],
  ]),
];

/* Вылепить тело заранее, уступая кадрам: pause - функция ожидания */
export async function warmBody(cls, pause) {
  for (const [, make] of partsOf(cls)) {
    make();
    await pause();
  }
}

/* cls - класс, u - величины проявления. Доспех надевается сверху */
export function buildBody({ cls, u }) {
  const g = new T.Group(),
    [jacket, trousers, hide] = COLORS[cls],
    std = (kind, color, roughness, over) =>
      wearable(new T.MeshStandardMaterial({ color, metalness: 0, roughness }), u, kind, over),
    m = {
      jacket: std('quilt', jacket, 0.9),
      trousers: std('cloth', trousers, 0.92, { slope: 0.6 }),
      hood: std('cloth', '#0e0f12', 0.85),
      hide: std('leather', hide, 0.6),
    };
  for (const [kind, make] of partsOf(cls)) addMesh(make(), m[kind], g);
  return g;
}
