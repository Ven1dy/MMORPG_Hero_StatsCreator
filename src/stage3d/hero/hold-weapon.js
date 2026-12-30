/**
 * Оружие и щит в руках.
 */
import { fistPoints, imageToScene } from './fist-points.js';
import { vec3 } from '../kit/math.js';
import { grip } from '../model/body-hands.js';
import { castShadows } from '../render/shadow.js';

/* Во сколько раз оружие меньше в руках модели: рядом с настоящим доспехом прежнее закрывало торс */
const SIZE = { w: 0.78, a: 0.8, m: 0.86 };

/* Оружие в правую руку, щит и лук - в левую */
export function placeWeapon(stage) {
  const w = stage.parts.weapon,
    s = stage.parts.shield,
    model = !!stage.look.armor,
    f = fistPoints(stage.figureLook || stage.look.look);
  /* После смены класса прежнее оружие остается на месте, пока новое готовится */
  if (w?.userData.cls === stage.look.cls) {
    holdWeapon(stage, w, f);
    if (model) fitWeapon(stage.look.cls, w);
  }
  if (s) {
    const [x, y] = imageToScene(...f[1]);
    s.position.set(x + 0.2, y + 0.12, 0.72);
    s.rotation.set(0.02, 0.34, -0.06);
    s.scale.setScalar(0.86);
    if (model) {
      s.position.copy(grip('w', 'l').at).add(SHIELD);
      s.rotation.set(0.02, 0.62, -0.08);
      s.scale.setScalar(0.67);
    }
  }
}

const SHIELD = vec3(0.2, 0.06, 0.16);

/* У модели кулак сжат вокруг известной точки. Посох опускается вдоль древка, чтобы стоять на полу */
function fitWeapon(cls, w) {
  const at = grip(cls, cls === 'a' ? 'l' : 'r').at,
    k = SIZE[cls];
  w.position.copy(at);
  /* Клинок уходит от лица в сторону */
  if (cls === 'w') w.rotation.z = 0.4;
  if (cls === 'm') w.position.y = (at.y + 0.03) * k - 0.03;
  w.scale.setScalar(cls === 'm' ? w.scale.y * k : k);
}

/* Оружие и щит рядом с моделью: золото матовее, свечение слабее, тени как у доспеха */
export function suitArms(o) {
  castShadows(o);
  const done = new Set();
  o.traverse(x => {
    const m = x.material;
    if (!m || done.has(m)) return;
    done.add(m);
    if (m.isSpriteMaterial) m.opacity *= 0.4;
    else if (m.isMeshStandardMaterial && m.metalness > 0.8) {
      m.roughness = Math.max(m.roughness, 0.45);
      m.envMapIntensity *= 0.7;
    }
  });
}

export function holdWeapon(stage, w, f) {
  const c = stage.look.cls,
    [x, y] = imageToScene(...f[c === 'a' ? 1 : 0]);
  w.position.set(x, y, c === 'm' ? 0.56 : 0.5);
  w.rotation.set(c === 'w' ? -0.05 : 0, 0, 0);
  if (c === 'w') {
    w.rotation.z = 0.28;
    w.rotation.y = 0.25;
  } else if (c === 'm') {
    w.rotation.z = 0.05;
    const k = (y + 0.03) / 1.9;
    w.scale.setScalar(k);
  } else {
    w.rotation.z = -0.05;
    w.rotation.y = -0.2;
  }
}
