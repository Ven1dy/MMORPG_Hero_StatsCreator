/**
 * Доспех класса по одной вещи: берется с готовой модели героя, тело убирается.
 */
import { stage } from './shoot.js';
import { T } from '../../../src/stage3d/kit/three.js';
import { buildHero } from '../../../src/stage3d/model/index.js';
import { revealUniforms } from '../../../src/stage3d/model/materials.js';

/* Имя рисунка -> [слот, поворот y, наклон x, на сколько сдвинуть левую и правую вещь навстречу] */
const PIECES = {
  helmet: ['head', -0.5, 0.06],
  shoulders: ['shoulders', -0.2, 0.2, 0.12],
  body: ['chest', -0.4, 0.06],
  bracers: ['bracers', -0.35, 0.12, 0.52],
  gloves: ['hands', -0.35, 0.12, 0.46],
  belt: ['belt', -0.35, 0.2],
  legs: ['legs', -0.4, 0.04],
  boots: ['feet', -0.6, 0.25, 0.24],
  cloak: ['cloak', Math.PI - 0.35, 0.04],
  backpack: ['back', Math.PI - 0.6, 0.12],
};
const CLASSES = { a: 'a', m: 'm' };

/* Парные вещи на рисунке стоят рядом, а не на ширине рук */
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

const split = kind => (CLASSES[kind.split('-')[0]] ? [kind[0], kind.slice(2)] : ['w', kind]);

/* Все имена: у воина без приставки, у лучника a-, у мага m- */
export const SUITS = ['', 'a-', 'm-'].flatMap(c => Object.keys(PIECES).map(k => c + k));

/* [группа вещи, поворот y, наклон x] */
export async function suitPiece(kind, q) {
  const [cls, name] = split(kind),
    [slot, yaw, lean, pull] = PIECES[name],
    u = revealUniforms('#ffffff', q),
    g = await buildHero({
      cls,
      gear: { [slot]: { q, accent: null } },
      u,
      uniforms: { t: { value: 3 }, px: { value: 900 } },
      renderer: stage.renderer,
      gone: () => false,
    });
  /* Первым в группе лежит тело */
  g.remove(g.children[0]);
  if (pull) pullTogether(g, pull);
  const box = new T.Group();
  box.add(g);
  return [box, yaw, lean];
}
