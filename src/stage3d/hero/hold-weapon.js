/**
 * Оружие и щит в руках: место, наклон и размер.
 */
import { vec3 } from '../kit/math.js';
import { grip } from '../model/body-hands.js';
import { T } from '../kit/three.js';
import { castShadows } from '../render/shadow.js';

/* Именное оружие класса: [поворот вокруг рукояти, размер, рука] */
const OWN = {
  w: [0, 0.78, 'r'],
  a: [-0.2, 0.8, 'l'],
  m: [0, 0.84, 'r'],
};

/* Вещи кузницы с рукоятью в кулаке: [поворот вокруг рукояти, размер] */
const FORGED = {
  sword: [0, 0.78],
  dagger: [0.1, 0.72],
  saber: [0, 0.75],
  rapier: [0, 0.8],
  axe: [0.15, 0.78],
  greataxe: [0.15, 0.86],
  hammer: [0.15, 0.78],
  mace: [0.15, 0.78],
  wand: [0.2, 0.66],
  sling: [0.3, 0.6],
  discs: [0.5, 0.62],
};

/* Вещи кузницы со своим наклоном: [наклон x, y, z, размер]. Длинные древки стоят почти отвесно, чтобы низ не задевал ногу,
   стволы и арбалет опущены вперед и вниз */
const LEANING = {
  scythe: [0.12, 0.4, 0.08, 0.92],
  spear: [0.12, 0.2, 0.07, 0.95],
  glaive: [0.12, 0.3, 0.07, 0.95],
  javelin: [0.12, 0.2, 0.1, 0.9],
  staff: [0.12, 0, 0.06, 0.92],
  bow: [0.12, 0.5, 0.15, 0.8],
  crossbow: [1.75, 0, 0.25, 0.78],
  pistol: [1.75, 0, 0.2, 0.76],
  musket: [1.9, 0, 0.2, 0.8],
  bombard: [1.75, 0, 0.2, 0.66],
};

/* Посохи класса сжаты ниже середины: древко опускается, чтобы стоять на полу */
const FLOOR = { m: 1 };

const SHIELD = vec3(0.2, 0.06, 0.16);

const AXES = new T.Matrix4(),
  ROLL = new T.Quaternion(),
  UP = vec3(0, 1, 0);

/* Оружие вдоль кулака g: рукоять выходит из кулака прямо. roll - поворот вокруг рукояти */
function alongFist(w, g, roll) {
  AXES.makeBasis(vec3().crossVectors(g.up, g.front), g.up, g.front);
  w.quaternion.setFromRotationMatrix(AXES).multiply(ROLL.setFromAxisAngle(UP, roll));
}

/* Поставить оружие и щит в кулаки модели */
export function placeArms(stage) {
  const { weapon: w, shield: s } = stage.parts,
    { weapon } = stage.look,
    cls = stage.figureCls;
  if (w && weapon && cls) {
    const lean = LEANING[weapon.kind],
      [roll, size, hand = 'r'] = (weapon.kind ? FORGED[weapon.kind] : OWN[cls]) ?? [0, lean[3]],
      g = grip(cls, hand) ?? grip(cls, 'r');
    w.position.copy(g.at);
    if (lean) w.rotation.set(lean[0], lean[1], lean[2]);
    else alongFist(w, g, roll);
    w.scale.setScalar(size);
    if (!weapon.kind && FLOOR[cls]) w.position.y = (w.position.y + 0.03) * size - 0.03;
  }
  if (s) {
    s.position.copy(grip('w', 'l').at).add(SHIELD);
    s.rotation.set(0.02, 0.62, -0.08);
    s.scale.setScalar(0.67);
  }
}

/* Оружие и щит рядом с доспехом: золото матовее, свечение слабее, тени как у доспеха */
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
