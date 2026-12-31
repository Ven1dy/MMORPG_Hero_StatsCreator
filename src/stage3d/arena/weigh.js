/**
 * Веса костей героя заранее, по одной сетке с паузами: rigHero находит их готовыми и не останавливает страницу.
 */
import { T } from '../kit/three.js';
import { makeSkeleton, skinFigure } from '../motion/skin.js';

const STILL = new T.Matrix4();

/* Сетки, которые гнутся вместе с телом: вложены в группы без сдвига, как в sortParts из motion/skin.js */
function bending(group, list = []) {
  for (const o of group.children) {
    if (o.matrixAutoUpdate) o.updateMatrix();
    if (!o.matrix.equals(STILL) || o.userData.apart || o.isInstancedMesh) continue;
    if (o.isMesh) list.push(o);
    else if (o.isGroup) bending(o, list);
  }
  return list;
}

/* figure - группа из buildHero. Веса пишутся в форму сетки, пробная копия со скелетом не сохраняется.
   Номер части в figure задает, к каким костям она относится, поэтому копия кладется в часть с тем же номером */
export async function weighAhead(figure, rest) {
  const skeleton = makeSkeleton(new T.Group()),
    parts = [...figure.children];
  for (const [i, part] of parts.entries())
    for (const o of bending(part)) {
      const probe = parts.map(() => new T.Group());
      probe[i].add(new T.Mesh(o.geometry, o.material));
      skinFigure(probe, skeleton);
      await rest();
    }
}
