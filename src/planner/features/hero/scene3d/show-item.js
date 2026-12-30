/**
 * Показ предмета: материалы, свет, круги и осколки вокруг.
 */
import { QUALITY } from '../../../data/quality.js';
import { makeEnvironment } from './environment.js';
import { drawFrame } from './frame.js';
import { buildAmulet } from './items/amulet.js';
import { buildShield } from './items/shield.js';
import { buildSword } from './items/sword.js';
import { disposeTree, shaderColor } from './kit/helpers.js';
import { addGlow, addMesh, glowMaterial } from './kit/mesh.js';
import { circle } from './kit/rune-textures.js';
import { makeMaterials } from './materials.js';
import { state } from '../../../state.js';
import { TAU } from '../../../../stage3d/kit/math.js';
import { T } from '../../../../stage3d/kit/three.js';

export const ITEM_BUILDERS = [buildSword, buildShield, buildAmulet];

/* Большие кольца рун вокруг предмета, i - номер кольца */
export function addRing(view, i) {
  const h = new T.Group();
  h.rotation.set(i ? 1.05 : -1.12, i ? 0.35 : -0.3, 0);
  view.fx.add(h);
  const r = addMesh(
    view,
    new T.RingGeometry(2.72 + i * 0.3, 3.42 + i * 0.3, 96),
    glowMaterial(view, circle, 0.75),
    null,
    h,
  );
  const uv = r.geometry.attributes.uv,
    p = r.geometry.attributes.position,
    ou = 3.42 + i * 0.3;
  for (let k = 0; k < p.count; k++) {
    const L = Math.hypot(p.getX(k), p.getY(k)),
      n = 0.385 + ((L - (2.72 + i * 0.3)) / 0.7) * 0.115;
    uv.setXY(k, 0.5 + (p.getX(k) / L) * n, 0.5 + (p.getY(k) / L) * n);
  }
  const e = addMesh(view, new T.TorusGeometry(ou + 0.03, 0.022, 8, 140), view.mat.gold, null, h);
  view.spinners.push([r, 'z', i ? -0.22 : 0.26]);
}

/* Показать предмет: kind - 0 меч, 1 щит, 2 амулет; q - качество */
export function showItem(view) {
  const q = state.q,
    kind = state.kind,
    c = QUALITY[q].c,
    id = q + '/' + kind;
  if (id === view.shown) return;
  const jump = view.shown !== '';
  view.shown = id;
  view.color = new T.Color(c);
  if (view.item) {
    view.root.remove(view.item);
    disposeTree(view.item);
  }
  disposeTree(view.fx);
  view.fx.clear();
  view.spinners = [];
  view.item = new T.Group();
  view.root.add(view.item);
  view.environment?.dispose();
  view.environment = makeEnvironment(view, c);
  view.scene.environment = view.environment;
  view.mat = makeMaterials(q, c);
  view.uniforms.uC.value = shaderColor(c);
  view.power = q / 10;
  view.hotLight.color.copy(view.color);
  ITEM_BUILDERS[kind](view, q);
  const gr = addMesh(
    view,
    new T.PlaneGeometry(8.4, 8.4),
    glowMaterial(view, circle, 0.12 + q * 0.075),
    [0, -3.5, 0],
    view.fx,
  );
  gr.rotation.x = -Math.PI / 2 + 0.12;
  view.spinners.push([gr, 'z', 0.12]);
  if (q > 4) {
    addGlow(view, [9, 1.6], 0.2 + q * 0.03, [0, -3.4, 0], view.fx);
  }
  if (q > 6)
    for (let i = 0; i < (q - 6) * 4; i++) {
      const g = addMesh(view, new T.OctahedronGeometry(0.13), view.mat.gem, null, view.fx);
      g.scale.set(0.8, 2.1, 0.8);
      view.spinners.push([g, 'orb', (i * TAU) / ((q - 6) * 4), i % 2 ? 2.9 : 3.35]);
    }
  if (q > 7) for (let i = 0; i < Math.min(2, q - 7); i++) addRing(view, i);
  if (jump) {
    view.popTime = view.time;
    view.dustUniforms.uB.value = 0;
  }
  if (view.calm) drawFrame(view, 0, true);
}
