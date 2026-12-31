/**
 * Что отражается в металле доспехов: комната с лампами цветов арены.
 */
import { color } from '../kit/math.js';
import { T } from '../kit/three.js';
import { warm } from '../render/warm.js';

/* Лампы комнаты: [ширина, высота, какой цвет описания, сила, место] */
const LAMPS = [
  [9, 16, 'main', 6, [-14, 9, 9]],
  [3, 20, 'side', 7, [14, 3, 8]],
  [20, 4, 'main', 3, [0, 17, 3]],
  [26, 15, 'main', 0.3, [3, 2, 24]],
  [26, 6, 'tint', 1, [0, -13, 6]],
  [6, 14, 'tint', 1.5, [-15, -1, -9]],
  [6, 14, 'tint', 1.5, [15, 2, -9]],
];

/* Собрать шейдеры генератора отражений до первого makeMirror: иначе он ждет их сборки и останавливает страницу.
   Материал размытия генератор создает сам, когда выделяет холсты размера 256, как в fromScene */
export function warmMirror(stage) {
  const { pmrem } = stage,
    basic = side => new T.MeshBasicMaterial({ side });
  pmrem._setSize(256);
  pmrem._allocateTargets().dispose();
  return warm(stage, [pmrem._blurMaterial, basic(T.DoubleSide), basic(T.BackSide)], stage.post.target);
}

/* m - поле mirror описания арены. Возвращает холст с окружением, его удаляет тот, кто вызвал */
export function makeMirror(stage, m) {
  const s = new T.Scene(),
    add = (g, c, k, at) => {
      const x = new T.Mesh(g, new T.MeshBasicMaterial({ color: color(c).multiplyScalar(k), side: T.DoubleSide }));
      x.position.set(...at);
      x.lookAt(0, 0, 0);
      s.add(x);
    };
  add(new T.SphereGeometry(30, 24, 16), m.room, 1, [0, 0, 0.01]);
  LAMPS.forEach(([w, h, name, k, at]) => add(new T.PlaneGeometry(w, h), m[name], k, at));
  const out = stage.pmrem.fromScene(s, 0.03);
  s.traverse(x => {
    x.geometry?.dispose();
    x.material?.dispose();
  });
  return out;
}
