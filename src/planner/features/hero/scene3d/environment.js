/**
 * Окружение: что отражается в металле.
 */
import { T } from '../../../../stage3d/kit/three.js';

/* Комната с лампами: отражается в металле. Снизу и сзади свет цвета качества */
export function makeEnvironment(view, c) {
  const s = new T.Scene();
  const g = (geo, cl, k, p, r) => {
    const m = new T.Mesh(
      geo,
      new T.MeshBasicMaterial({ color: new T.Color(cl).multiplyScalar(k), side: T.DoubleSide }),
    );
    m.position.set(...p);
    if (r) m.lookAt(0, 0, 0);
    s.add(m);
  };
  g(new T.SphereGeometry(30, 24, 16), '#24383e', 1, [0, 0, 0]);
  g(new T.PlaneGeometry(26, 15), '#ffdca6', 0.36, [3, 2, 24], 1);
  g(new T.PlaneGeometry(9, 7), '#fff0d2', 1.1, [6, 7, 22], 1);
  g(new T.PlaneGeometry(9, 16), '#fff0d2', 7, [-14, 9, 9], 1);
  g(new T.PlaneGeometry(3, 20), '#cfefff', 8, [14, 3, 8], 1);
  g(new T.PlaneGeometry(20, 4), '#ffffff', 3.5, [0, 17, 3], 1);
  g(new T.PlaneGeometry(26, 7), c, 3.6, [0, -14, 6], 1);
  g(new T.PlaneGeometry(6, 14), c, 4, [-15, -2, -9], 1);
  g(new T.PlaneGeometry(6, 14), c, 4, [15, 2, -9], 1);
  g(new T.PlaneGeometry(2, 12), '#ffffff', 4, [-4, 4, 18], 1);
  const t = view.pmrem.fromScene(s, 0.02).texture;
  s.traverse(x => {
    x.geometry?.dispose();
    x.material?.dispose();
  });
  return t;
}
