/**
 * Окружение: что отражается в металле.
 */
import { color } from '../kit/math.js';
import { T } from '../kit/three.js';

/* Комната с лампами: отражается в металле, c - цвет класса */
export const makeEnvironment = (stage, c) => {
  const s = new T.Scene(),
    g = (geo, cl, k, p) => {
      const m = new T.Mesh(
        geo,
        new T.MeshBasicMaterial({ color: color(cl).multiplyScalar(k), side: T.DoubleSide }),
      );
      m.position.set(...p);
      m.lookAt(0, 0, 0);
      s.add(m);
    };
  g(new T.SphereGeometry(30, 24, 16), '#16252a', 1, [0, 0, 0.01]);
  g(new T.PlaneGeometry(9, 16), '#fff0d2', 6, [-14, 9, 9]);
  g(new T.PlaneGeometry(3, 20), '#cfefff', 7, [14, 3, 8]);
  g(new T.PlaneGeometry(20, 4), '#ffffff', 3, [0, 17, 3]);
  g(new T.PlaneGeometry(26, 15), '#ffdca6', 0.3, [3, 2, 24]);
  g(new T.PlaneGeometry(26, 6), c, 1, [0, -13, 6]);
  g(new T.PlaneGeometry(6, 14), c, 1.5, [-15, -1, -9]);
  g(new T.PlaneGeometry(6, 14), c, 1.5, [15, 2, -9]);
  const t = stage.pmrem.fromScene(s, 0.03);
  s.traverse(x => {
    x.geometry?.dispose();
    x.material?.dispose();
  });
  return t;
};
