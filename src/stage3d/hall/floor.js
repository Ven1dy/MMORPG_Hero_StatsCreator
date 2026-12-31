/**
 * Помост, рунный круг, пол.
 */
import { stoneMaterial, trimMaterial } from './materials.js';
import { FLOOR_Y, STEP, STEP_Y, TOP } from './podium.js';
import { tinted } from './tinted.js';
import { metal } from '../kit/materials.js';
import { circle } from '../kit/rune-textures.js';
import { addMesh } from '../kit/shapes.js';
import { grit, marble, soft } from '../kit/textures.js';
import { T } from '../kit/three.js';
import { LIVE } from '../render/layers.js';

/* Помост: верх полупрозрачный, под ним видно отражение. В полу зала вырез под помост */
export function addFloor(stage) {
  const top = addMesh(
    new T.CircleGeometry(TOP, 96),
    metal('#fff', 0.55, 0.16, { map: marble, transparent: true, opacity: 0.8, envMapIntensity: 0.7 }),
    stage.hall,
  );
  top.rotation.x = -Math.PI / 2;
  top.renderOrder = -5;
  const rc = addMesh(
    new T.CircleGeometry(TOP * 0.9, 96),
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
  rc.renderOrder = -12;
  rc.layers.set(LIVE);
  tinted(stage, rc.material, 0.85, 0.1);
  stage.ticks.add(t => (rc.rotation.z = t * 0.05));
  const ring = (r, y, w, m) => {
    const x = addMesh(new T.TorusGeometry(r, w, 10, 128), m, stage.hall, [0, y, 0]);
    x.rotation.x = Math.PI / 2;
    return x;
  };
  ring(TOP, 0, 0.045, trimMaterial);
  ring(TOP + 0.01, -0.12, 0.018, tinted(stage, new T.MeshBasicMaterial(), 2.4, 0.15));
  addMesh(new T.CylinderGeometry(TOP, TOP + 0.05, 0.26, 96, 1, true), stoneMaterial, stage.hall, [0, -0.13, 0]);
  const s2 = addMesh(
    new T.RingGeometry(TOP, STEP, 96),
    metal('#1b2a30', 0.4, 0.35, { envMapIntensity: 0.6 }),
    stage.hall,
    [0, STEP_Y, 0],
  );
  s2.rotation.x = -Math.PI / 2;
  ring(STEP, STEP_Y, 0.04, trimMaterial);
  addMesh(new T.CylinderGeometry(STEP, STEP + 0.05, 0.24, 96, 1, true), stoneMaterial, stage.hall, [0, -0.38, 0]);
  const fl2 = addMesh(
    new T.RingGeometry(STEP, 34, 96, 1),
    metal('#0e171b', 0.5, 0.34, { bumpMap: grit, bumpScale: 0.01, envMapIntensity: 0.45 }),
    stage.hall,
    [0, FLOOR_Y, 0],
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
