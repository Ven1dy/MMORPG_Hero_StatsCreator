/**
 * Помост, рунный круг, пол.
 */
import { stoneMaterial, trimMaterial } from './materials.js';
import { tinted } from './tinted.js';
import { metal } from '../kit/materials.js';
import { circle } from '../kit/rune-textures.js';
import { addMesh } from '../kit/shapes.js';
import { grit, marble, soft } from '../kit/textures.js';
import { T } from '../kit/three.js';

/* Помост: верх полупрозрачный, под ним видно отражение. В полу зала вырез под помост */
export function addFloor(stage) {
  const top = addMesh(
    new T.CircleGeometry(2.55, 96),
    metal('#fff', 0.55, 0.16, { map: marble, transparent: true, opacity: 0.8, envMapIntensity: 0.7 }),
    stage.hall,
  );
  top.rotation.x = -Math.PI / 2;
  top.renderOrder = -5;
  /* Зал рисуется отдельно от героя: этот пол невидим и только закрывает то, что опустилось ниже помоста */
  const mask = addMesh(new T.CircleGeometry(2.55, 48), new T.MeshBasicMaterial({ colorWrite: false }), stage.scene);
  mask.rotation.x = -Math.PI / 2;
  mask.renderOrder = -9;
  mask.layers.set(3);
  const rc = addMesh(
    new T.CircleGeometry(2.3, 96),
    new T.MeshBasicMaterial({
      map: circle,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
    stage.hall,
    [0, 0.006, 0],
  );
  rc.rotation.x = -Math.PI / 2;
  tinted(stage, rc.material, 0.85, 0.1);
  stage.ticks.add(t => (rc.rotation.z = t * 0.05));
  const ring = (r, y, w, m) => {
    const x = addMesh(new T.TorusGeometry(r, w, 10, 128), m, stage.hall, [0, y, 0]);
    x.rotation.x = Math.PI / 2;
    return x;
  };
  ring(2.55, 0, 0.045, trimMaterial);
  ring(2.56, -0.12, 0.018, tinted(stage, new T.MeshBasicMaterial(), 2.4, 0.15));
  addMesh(new T.CylinderGeometry(2.55, 2.6, 0.26, 96, 1, true), stoneMaterial, stage.hall, [0, -0.13, 0]);
  const s2 = addMesh(
    new T.RingGeometry(2.55, 3.15, 96),
    metal('#1b2a30', 0.4, 0.35, { envMapIntensity: 0.6 }),
    stage.hall,
    [0, -0.26, 0],
  );
  s2.rotation.x = -Math.PI / 2;
  ring(3.15, -0.26, 0.04, trimMaterial);
  addMesh(new T.CylinderGeometry(3.15, 3.2, 0.24, 96, 1, true), stoneMaterial, stage.hall, [0, -0.38, 0]);
  const fl2 = addMesh(
    new T.RingGeometry(3.15, 34, 96, 1),
    metal('#0e171b', 0.5, 0.34, { bumpMap: grit, bumpScale: 0.01, envMapIntensity: 0.45 }),
    stage.hall,
    [0, -0.5, 0],
  );
  fl2.rotation.x = -Math.PI / 2;
  /* ковер света от витража на полу */
  const pool = addMesh(
    new T.PlaneGeometry(9, 16),
    new T.MeshBasicMaterial({
      map: soft,
      transparent: true,
      opacity: 0.12,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
    stage.hall,
    [0, -0.49, -7],
  );
  pool.rotation.x = -Math.PI / 2;
  tinted(stage, pool.material, 1);
}
