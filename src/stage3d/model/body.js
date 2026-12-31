/**
 * Тело героя под доспехом: темная стеганая куртка, штаны, перчатки, сапоги и голова в подшлемнике.
 */
import { handJob } from './body-hands.js';
import { wearable } from './materials.js';
import { offload } from './offload.js';
import { settleGeometry } from './proportion.js';
import { shapeFrom } from './sculpt.js';
import { addMesh } from '../kit/shapes.js';
import { T } from '../kit/three.js';

/* Цвета класса: куртка, штаны, кожа */
const COLORS = {
  w: ['#2d2522', '#241f1e', '#2a1f18'],
  a: ['#262b22', '#25241e', '#2b2118'],
  m: ['#232538', '#1d1e2c', '#241f26'],
};

/* Части тела класса: [поверхность, имя формы, задание для offload.js] */
const partsOf = cls => [
  ['jacket', 'torso', ['body', 'torso']],
  ['trousers', 'legs', ['body', 'legs']],
  ['hood', 'head', ['body', 'head']],
  ...['r', 'l'].flatMap(s => [
    ['hide', 'boot' + s, ['body', 'boot' + s]],
    ['hide', 'hand' + cls + s, ['forms', handJob(cls, s)]],
  ]),
];

/* Лепка занимает десятки миллисекунд, а форма зависит только от класса: второй раз берем готовую */
const orders = {},
  ready = {};

/* Вылепить тело заранее. buildBody можно вызывать, когда обещание выполнено */
export const warmBody = cls =>
  Promise.all(
    partsOf(cls).map(([, name, job]) => (orders[name] ??= offload(...job).then(x => (ready[name] = settleGeometry(shapeFrom(x)))))),
  );

/* cls - класс, u - величины проявления. Доспех надевается сверху. Сначала нужен warmBody */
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
  for (const [kind, name] of partsOf(cls)) addMesh(ready[name], m[kind], g);
  return g;
}
