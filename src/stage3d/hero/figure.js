/**
 * Герой на сцене: сборка 3D-модели, проявление и смена.
 */
import { syncParts } from './parts.js';
import { placeArms } from './hold-weapon.js';
import { dispose, setLayer } from '../kit/dispose.js';
import { buildHero } from '../model/index.js';
import { revealUniforms, rimPower } from '../model/materials.js';
import { startBurst } from '../render/burst.js';
import { renderOnce } from '../render/loop.js';
import { compileAhead, uploadTextures } from '../render/compile.js';
import { HERO, markCasters } from '../render/layers.js';
import { touchFloor } from '../render/silhouette.js';
import { castShadows, enableShadow } from '../render/shadow.js';

/* Убрать прошлого героя: trans - растворить навстречу новому, иначе сразу */
function clearFigure(stage, trans) {
  if (stage.leaving) (dispose(stage.leaving), (stage.leaving = null));
  if (!stage.figure) return;
  if (trans && stage.open && !stage.calm) {
    stage.leaving = stage.figure;
    const { u } = stage.leaving.userData;
    u.uS.value = -1;
    u.uD.value = 0;
  } else dispose(stage.figure);
}

/* Вывести на сцену героя g класса cls. show - проявить снизу вверх. До открытия сцены на его месте стоит снимок,
   поэтому первый герой сразу виден целиком */
function enterFigure(stage, g, cls, show) {
  stage.figure = g;
  stage.figureCls = cls;
  stage.root.visible = true;
  setLayer(g, HERO);
  markCasters(g);
  touchFloor(stage);
  stage.root.add(g);
  if (!stage.open) g.userData.u.uD.value = 1;
  else if (show) {
    stage.reveal = stage.calm ? 9 : 0;
    startBurst(stage, 1);
  }
  /* Оружие нового класса ждало его модель */
  syncParts(stage);
  placeArms(stage);
  renderOnce(stage);
}

/* Все материалы группы */
const materialsOf = g => {
  const a = new Set();
  g.traverse(x => x.material && a.add(x.material));
  return a;
};

/* Собрать модель по набору stage.look. Сменился класс - проявляется новый герой, сменилась вещь - модель подменяется
   на месте. До готовности новой модели на сцене стоит прежняя */
export async function buildModel(stage) {
  stage.building++;
  try {
    await assemble(stage);
  } catch (e) {
    console.warn(e);
    if (!stage.figure) stage.failed = true;
  } finally {
    stage.building--;
  }
}

async function assemble(stage) {
  const t = ++stage.loadToken,
    z = stage.look,
    same = () => stage.figure && stage.figureCls === z.cls,
    gone = () => t !== stage.loadToken || stage.dead,
    u = same() ? stage.figure.userData.u : revealUniforms(z.color, z.q, stage.calm);
  u.uR.value = rimPower(z.q);
  enableShadow(stage);
  const g = await buildHero({ cls: z.cls, gear: z.armor, u, uniforms: stage.uniforms, renderer: stage.renderer, gone });
  castShadows(g);
  materialsOf(g).forEach(m => (m.envMapIntensity *= 0.72));
  if (!gone()) await compileAhead(stage, g);
  if (!gone()) await uploadTextures(stage, g);
  if (gone()) return dispose(g);
  const trans = !same();
  clearFigure(stage, trans);
  g.visible = true;
  g.userData.u = u;
  u.uC.value.set(stage.look.color);
  enterFigure(stage, g, z.cls, trans);
}
