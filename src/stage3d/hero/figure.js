/**
 * Герой на сцене: картинка с глубиной или 3D-модель, проявление и смена.
 */
import { fistPoints } from './fist-points.js';
import { placeWeapon } from './hold-weapon.js';
import { HERO_PLANE } from './planes.js';
import { reliefMaterial } from './relief.js';
import { dispose, setLayer } from '../kit/dispose.js';
import { vec3 } from '../kit/math.js';
import { addMesh } from '../kit/shapes.js';
import { T } from '../kit/three.js';
import { buildHero } from '../model/index.js';
import { revealUniforms, rimPower } from '../model/materials.js';
import { startBurst } from '../render/burst.js';
import { renderOnce } from '../render/loop.js';
import { compileAhead } from '../render/compile.js';
import { castShadows, enableShadow } from '../render/shadow.js';

/* Убрать прошлого героя: trans - растворить навстречу новому, иначе сразу */
function clearFigure(stage, trans) {
  if (stage.leaving) (dispose(stage.leaving), (stage.leaving = null));
  if (!stage.figure) return;
  if (trans && !stage.calm) {
    stage.leaving = stage.figure;
    stage.leaving.userData.m.forEach(m => {
      m.userData.u.uS.value = -1;
      m.userData.u.uD.value = 0;
    });
  } else dispose(stage.figure);
}

/* Вывести на сцену героя g. show - начать проявление снизу вверх */
function enterFigure(stage, g, look, trans, show) {
  stage.figure = g;
  stage.root.visible = true;
  stage.figureLook = look;
  stage.figureModel = !!g.userData.model;
  stage.figureCls = stage.look.cls;
  setLayer(g, 1);
  stage.root.add(g);
  if (show) stage.reveal = stage.calm ? 9 : 0;
  if (trans) startBurst(stage, 1);
  placeWeapon(stage);
  renderOnce(stage);
}

/* Поставить героя-картинку: t - карты, look - облик, trans - проявить снизу вверх, а старого растворить */
export function buildFigure(stage, t, look, trans) {
  clearFigure(stage, trans);
  const g = new T.Group(),
    c = stage.look.color,
    e = 0.9 + stage.look.q * 0.16,
    d = trans && !stage.calm ? 0 : 1,
    body = reliefMaterial(stage.uniforms, t, { c, d, e, rim: 0.12 + stage.look.q * 0.028 }),
    ms = [body];
  addMesh(HERO_PLANE, body, g, [0, 1.8, 0]);
  const f = fistPoints(look),
    hand = p => {
      const m = reliefMaterial(stage.uniforms, t, {
        c,
        d,
        e,
        rim: 0.12,
        fist: vec3(p[0] / 1024, 1 - p[1] / 1536, 0.047),
      });
      ms.push(m);
      addMesh(HERO_PLANE, m, g, [0, 1.8, 0.24]);
    };
  if (stage.look.weapon) hand(f[stage.look.cls === 'a' ? 1 : 0]);
  g.userData.m = ms;
  if (!trans) stage.reveal = 9;
  enterFigure(stage, g, look, trans, trans);
}

/* Все материалы группы */
const materialsOf = g => {
  const a = [];
  g.traverse(x => x.material && a.push(x.material));
  return a;
};

/* Поставить героя-модель. Сменился класс - проявляется новый, сменилась вещь - модель подменяется на месте.
   false - модель собрать не вышло, нужна картинка */
export async function buildModel(stage) {
  stage.building++;
  try {
    return await assemble(stage);
  } finally {
    stage.building--;
  }
}

async function assemble(stage) {
  const t = ++stage.loadToken,
    z = stage.look,
    same = () => stage.figureModel && stage.figureCls === z.cls,
    gone = () => t !== stage.loadToken || stage.dead,
    u = same() ? stage.figure.userData.m[0].userData.u : revealUniforms(z.color, z.q, stage.calm);
  let g;
  u.uR.value = rimPower(z.q);
  enableShadow(stage);
  try {
    g = await buildHero({ cls: z.cls, gear: z.armor, u, uniforms: stage.uniforms, renderer: stage.renderer, gone });
  } catch (e) {
    console.warn(e);
    return false;
  }
  castShadows(g);
  new Set(materialsOf(g)).forEach(m => (m.envMapIntensity *= 0.72));
  if (!gone()) await compileAhead(stage, g);
  if (gone()) {
    dispose(g);
    return true;
  }
  const trans = !same();
  clearFigure(stage, trans);
  g.visible = g.userData.model = true;
  g.userData.m = [{ userData: { u } }];
  u.uC.value.set(stage.look.color);
  enterFigure(stage, g, stage.look.look, trans, trans);
  return true;
}
