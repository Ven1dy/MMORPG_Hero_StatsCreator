/**
 * Студийный свет просмотра: ключевой с тенью, заполняющий, два контровых и панели, которые отражаются в металле.
 */
import { color } from '../kit/math.js';
import { T } from '../kit/three.js';

/* [ширина, высота, цвет, яркость, место] */
const PANELS = [
  [14, 18, '#fff0d8', 3.4, [-14, 9, 10]],
  [4, 22, '#d5eaff', 4.2, [15, 3, 8]],
  [24, 6, '#ffffff', 2.6, [0, 17, 4]],
  [8, 20, '#cfe2ff', 1.6, [-12, 4, -13]],
  [8, 20, '#ffe6c4', 1.6, [13, 5, -12]],
  [10, 24, '#0b0e12', 1, [5, 0, 20]],
  [26, 9, '#7a5c3c', 0.7, [0, -13, 6]],
];

function reflections(pmrem) {
  const s = new T.Scene(),
    add = (g, m) => {
      const x = new T.Mesh(g, m);
      s.add(x);
      return x;
    };
  add(new T.SphereGeometry(30, 24, 16), new T.MeshBasicMaterial({ color: '#39434b', side: T.BackSide }));
  for (const [w, h, c, k, p] of PANELS) {
    const x = add(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: color(c).multiplyScalar(k), side: T.DoubleSide }));
    x.position.set(...p);
    x.lookAt(0, 0, 0);
  }
  const t = pmrem.fromScene(s, 0.03);
  s.traverse(x => {
    x.geometry?.dispose();
    x.material?.dispose();
  });
  return t;
}

const lamp = (scene, c, k, p) => {
  const l = new T.DirectionalLight(c, k);
  l.position.set(...p);
  scene.add(l, l.target);
  return l;
};

/* Откуда светит ключевой, единичный вектор */
export const KEY = new T.Vector3(-0.46, 0.7, 0.62).normalize();

/* Поля сцены: key - свет с тенью, rims - контровые, environment - отражения */
export function studioLight(scene, pmrem) {
  const environment = reflections(pmrem),
    key = lamp(scene, '#fff0dc', 2.15, KEY.toArray());
  scene.environment = environment.texture;
  key.castShadow = true;
  key.shadow.radius = 3;
  lamp(scene, '#a9cdf2', 0.55, [7, 1.5, 6]);
  return { environment, key, rims: [lamp(scene, '#fff', 2, [5, 5, -7]), lamp(scene, '#fff', 1.3, [-6, 2, -6])] };
}
