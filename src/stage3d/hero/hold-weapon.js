/**
 * Оружие и щит в руках: место, наклон и размер.
 */
import { vec3 } from '../kit/math.js';
import { grip } from '../model/body-hands.js';
import { castShadows } from '../render/shadow.js';

/* Именное оружие класса: [наклон x, y, z, размер, рука] */
const OWN = {
  w: [-0.05, 0.25, 0.4, 0.78, 'r'],
  a: [0, -0.2, -0.05, 0.8, 'l'],
  m: [0, 0, 0.05, 0.84, 'r'],
};

/* То же для вещей кузницы. Стволы и арбалет опущены вперед и вниз, остальное смотрит вверх */
const FORGED = {
  sword: [-0.05, 0.25, 0.4, 0.78],
  dagger: [0.15, 0.3, 0.35, 0.72],
  saber: [-0.05, 0.25, 0.4, 0.75],
  rapier: [-0.05, 0.25, 0.38, 0.8],
  axe: [0, 0.35, 0.44, 0.78],
  greataxe: [0, 0.3, 0.28, 0.86],
  hammer: [0, 0.35, 0.3, 0.78],
  mace: [0, 0.35, 0.3, 0.78],
  scythe: [0, 0.4, 0.1, 0.92],
  spear: [0, 0.2, 0.07, 0.95],
  glaive: [0, 0.3, 0.07, 0.95],
  javelin: [0, 0.2, 0.12, 0.9],
  staff: [0, 0, 0.06, 0.92],
  bow: [0, 0.5, 0.2, 0.8],
  crossbow: [1.75, 0, 0.25, 0.78],
  wand: [0, 0.2, 0.32, 0.66],
  sling: [0, 0.3, 0.3, 0.6],
  discs: [0, 0.5, 0.1, 0.62],
  pistol: [1.75, 0, 0.2, 0.76],
  musket: [1.9, 0, 0.2, 0.8],
  bombard: [1.75, 0, 0.2, 0.66],
};

/* Посохи класса сжаты ниже середины: древко опускается, чтобы стоять на полу */
const FLOOR = { m: 1 };

const SHIELD = vec3(0.2, 0.06, 0.16);

/* Поставить оружие и щит в кулаки модели */
export function placeArms(stage) {
  const { weapon: w, shield: s } = stage.parts,
    { weapon } = stage.look,
    cls = stage.figureCls;
  if (w && weapon && cls) {
    const [x, y, z, k, hand = 'r'] = weapon.kind ? FORGED[weapon.kind] : OWN[cls];
    w.position.copy((grip(cls, hand) ?? grip(cls, 'r')).at);
    w.rotation.set(x, y, z);
    w.scale.setScalar(k);
    if (!weapon.kind && FLOOR[cls]) w.position.y = (w.position.y + 0.03) * k - 0.03;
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
