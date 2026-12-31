/**
 * Одна вещь доспеха отдельно от героя: берется с готовой модели класса, тело убирается.
 */
import { suitOf } from './kinds.js';
import { dispose, setLayer } from '../stage3d/kit/dispose.js';
import { T } from '../stage3d/kit/three.js';
import { buildHero } from '../stage3d/model/index.js';
import { revealUniforms } from '../stage3d/model/materials.js';

/* Парные вещи стоят рядом, а не на ширине рук */
function pullTogether(g, d) {
  g.updateMatrixWorld(true);
  const v = new T.Vector3();
  g.traverse(x => {
    if (!x.isMesh) return;
    const p = x.geometry.attributes.position,
      back = x.matrixWorld.clone().invert();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(x.matrixWorld);
      v.x -= Math.sign(v.x) * d;
      v.applyMatrix4(back);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    p.needsUpdate = true;
  });
}

/* kind - вид доспеха из kinds.js, q - качество, accent - цвет сета или босса, ctx - { uniforms, renderer, gone } */
export async function suitModel(kind, q, accent, { uniforms, renderer, gone }) {
  const { cls, slot, pull } = suitOf(kind),
    u = revealUniforms(accent ?? '#ffffff', q),
    g = await buildHero({ cls, gear: { [slot]: { q, accent: accent ?? null } }, u, uniforms, renderer, gone }),
    /* первым в группе лежит тело */
    [body] = g.children;
  g.remove(body);
  dispose(body);
  if (pull) pullTogether(g, pull);
  return setLayer(g, 0);
}
