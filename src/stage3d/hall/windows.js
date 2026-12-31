/**
 * Витраж и узкие окна.
 */
import { tinted } from './tinted.js';
import { lancetTexture, roseTexture } from './window-textures.js';
import { addGlow } from '../kit/glow.js';
import { metal } from '../kit/materials.js';
import { TAU } from '../kit/math.js';
import { addMesh } from '../kit/shapes.js';
import { T } from '../kit/three.js';

/* Задняя стена, витраж, узкие окна */
export function addWindows(stage) {
  addMesh(new T.PlaneGeometry(60, 30), metal('#0c161a', 0.1, 0.95), stage.hall, [0, 8, -17.6]);
  /* Этот же рисунок ложится пятном света на пол: floor-light.js */
  stage.rose = roseTexture();
  const RW = new T.Group();
  RW.position.set(0, 5.7, -16.8);
  stage.hall.add(RW);
  tinted(
    stage,
    addMesh(new T.CircleGeometry(4.6, 96), new T.MeshBasicMaterial({ map: stage.rose, fog: false }), RW)
      .material,
    0.62,
    0.04,
  );
  const tr = metal('#7a5a2a', 1, 0.4, { fog: false });
  for (const [r, w] of [
    [4.7, 0.17],
    [4.05, 0.05],
    [2.32, 0.07],
    [1.2, 0.06],
    [0.36, 0.05],
  ])
    addMesh(new T.TorusGeometry(r, w, 10, 120), tr, RW, [0, 0, 0.05]);
  for (let i = 0; i < 16; i++) {
    const m = addMesh(new T.BoxGeometry(3.4, 0.055, 0.08), tr, RW);
    const a = (i * TAU) / 16 + TAU / 32;
    m.position.set(Math.cos(a) * 2.95, Math.sin(a) * 2.95, 0.05);
    m.rotation.z = a;
  }
  const halo = addGlow('#fff', 15, 0.13, [0, 5.7, -16.2], stage.hall);
  tinted(stage, halo.material, 1);
  const lan = lancetTexture();
  for (const x of [-10.6, -7.6, 7.6, 10.6])
    tinted(
      stage,
      addMesh(
        new T.PlaneGeometry(1.5, 6.4),
        new T.MeshBasicMaterial({ map: lan, fog: false, blending: T.AdditiveBlending, transparent: true }),
        stage.hall,
        [x, 4.4, -17.3],
      ).material,
      0.35,
      0.1,
    );
}
