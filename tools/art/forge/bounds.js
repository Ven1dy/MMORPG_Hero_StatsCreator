/**
 * Границы вещи для камеры.
 */
import { vec3 } from '../../../src/stage3d/kit/math.js';
import { T } from '../../../src/stage3d/kit/three.js';

/* Границы предмета: по ним камера встает так, чтобы он занял кадр. staff - нижняя часть посоха не в счет */
export function boundsOf(r, g, staff) {
  const bb = new T.Box3(),
    t = new T.Box3();
  r.traverse(x => {
    if (!x.isMesh || x.userData.fx) return;
    if (x.isInstancedMesh) {
      const m = new T.Matrix4();
      x.geometry.computeBoundingBox();
      for (let k = 0; k < x.count; k++) {
        x.getMatrixAt(k, m);
        t.copy(x.geometry.boundingBox).applyMatrix4(m).applyMatrix4(x.matrixWorld);
        bb.union(t);
      }
    } else {
      x.geometry.computeBoundingBox();
      const p = x.geometry.attributes.position,
        v = vec3(0, 0, 0);
      for (let k = 0; k < p.count; k += 3) {
        v.fromBufferAttribute(p, k).applyMatrix4(x.matrixWorld);
        if (staff && g.worldToLocal(v.clone()).y < 0.75) continue;
        bb.expandByPoint(v);
      }
    }
  });
  return bb;
}
