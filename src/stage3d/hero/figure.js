/**
 * Герой: тело, кисть поверх оружия, проявление.
 */
import { fistPoints } from './fist-points.js';
import { placeWeapon } from './hold-weapon.js';
import { HERO_PLANE } from './planes.js';
import { reliefMaterial } from './relief.js';
import { dispose, setLayer } from '../kit/dispose.js';
import { vec3 } from '../kit/math.js';
import { addMesh } from '../kit/shapes.js';
import { T } from '../kit/three.js';
import { startBurst } from '../render/burst.js';
import { renderOnce } from '../render/loop.js';

/* Поставить героя: t - карты, look - облик, trans - проявить снизу вверх, а старого растворить */
export function buildFigure(stage, t, look, trans) {
  if (stage.leaving) (dispose(stage.leaving), (stage.leaving = null));
  if (stage.figure) {
    if (trans && !stage.calm) {
      stage.leaving = stage.figure;
      stage.leaving.userData.m.forEach(m => {
        m.userData.u.uS.value = -1;
        m.userData.u.uD.value = 0;
      });
    } else dispose(stage.figure);
  }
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
  stage.figure = g;
  stage.root.visible = true;
  stage.figureLook = look;
  setLayer(g, 1);
  stage.root.add(g);
  stage.reveal = d ? 9 : 0;
  if (trans) startBurst(stage, 1);
  placeWeapon(stage);
  renderOnce(stage);
}
