/**
 * Миниатюры оружия и крыльев.
 */
import { dispose } from '../kit/dispose.js';
import { vec3 } from '../kit/math.js';
import { T } from '../kit/three.js';
import { compileAhead } from '../render/compile.js';
import { enqueue, makeFilm, photograph } from './film.js';
import { buildWeapon } from '../weapons/index.js';
import { buildWings } from '../wings/index.js';

/* Свет для миниатюр */
export function thumbScene(stage) {
  const s = new T.Scene();
  s.environment = stage.scene.environment;
  for (const [p, i, cl] of [
    [[-4, 6, 8], 1.6, '#ffe9c8'],
    [[6, 1, 4], 0.8, '#a9d0ff'],
  ]) {
    const l = new T.DirectionalLight(cl, i);
    l.position.set(...p);
    s.add(l);
  }
  return s;
}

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

/* Пять миниатюр: kind 'wings' - крылья, иначе оружие класса cls */
export const makeThumbs = (stage, kind, cls, colors) =>
  enqueue(
    stage,
    async () => {
      const w = kind === 'wings' ? 400 : 300,
        h = kind === 'wings' ? 300 : 400,
        film = makeFilm(w, h, 1.15),
        s = thumbScene(stage),
        c = new T.PerspectiveCamera(20, w / h, 0.1, 60),
        out = [];
      for (let i = 0; i < 5 && !stage.dead; i++) {
        /* Герой важнее: миниатюры ждут, пока он собирается */
        do await new Promise(r => setTimeout(r, 40));
        while (stage.building && !stage.dead);
        const g =
          kind === 'wings'
            ? buildWings(stage.uniforms, i, 8)
            : buildWeapon(stage.uniforms, cls, i, colors?.[i] || '#ffb060', 7);
        g.traverse(x => {
          if (x.userData.fx) x.visible = x.isSprite ? false : !x.isPoints;
        });
        (g.userData.tick || []).forEach(f => f(3));
        const r = new T.Group();
        r.add(g);
        if (kind !== 'wings') {
          g.rotation.z = cls === 'w' ? -0.62 : cls === 'm' ? -0.5 : -0.32;
          g.rotation.y = 0.3;
        }
        s.add(r);
        r.updateMatrixWorld(true);
        const bb = boundsOf(r, g, kind !== 'wings' && cls === 'm'),
          m = bb.getCenter(vec3(0, 0, 0)),
          z = bb.getSize(vec3(0, 0, 0)),
          dd = (Math.max(z.y, (z.x * h) / w) * 0.54) / Math.tan((10 * Math.PI) / 180);
        c.position.set(m.x, m.y, m.z + dd);
        c.lookAt(m);
        c.updateMatrixWorld();
        await compileAhead(stage, r, s, film.a);
        out.push(photograph(stage, film, s, c, '#000', 0).toDataURL('image/webp', 0.88));
        dispose(r);
      }
      film.dispose();
      return out;
    },
    () => [],
  );
