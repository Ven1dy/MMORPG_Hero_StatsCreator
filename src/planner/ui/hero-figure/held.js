/**
 * Оружие и щит в руках героя: поворот, размер, место на холсте 768x1152.
 */
import { WEAPON_GRIPS } from '../../data/hero-layers.js';

/* Кулак правой руки и середина щита на левой */
const FIST = [214, 586];
const SHIELD = [572, 560];

/* [куда смотрит острие в градусах от вертикали по часовой стрелке, точек холста на единицу модели] */
const POSE = {
  sword: [203, 190],
  dagger: [203, 175],
  saber: [203, 185],
  rapier: [203, 195],
  axe: [-14, 190],
  greataxe: [-8, 215],
  hammer: [-14, 190],
  mace: [-14, 190],
  scythe: [-6, 225],
  spear: [-5, 240],
  glaive: [-5, 235],
  javelin: [-8, 230],
  staff: [-5, 235],
  bow: [-8, 215],
  crossbow: [205, 190],
  wand: [-16, 165],
  sling: [200, 150],
  discs: [0, 165],
  pistol: [215, 150],
  musket: [200, 200],
  bombard: [215, 165],
};

const px = (x, y, w) => `left:${(x / 7.68).toFixed(2)}%;top:${(y / 11.52).toFixed(2)}%;width:${(w / 7.68).toFixed(2)}%`;

/* Щитом закрываются и двуручным щитом-отражателем */
export const isShield = art => !POSE[art];

export function heldStyle(art, q) {
  const [gx, gy, unit] = WEAPON_GRIPS[art][q],
    [dir, size] = POSE[art],
    w = size / unit;
  // на рисунке острие смотрит вверх и вправо, под 45 градусов
  return `${px(FIST[0] - gx * w, FIST[1] - gy * w, w)};transform-origin:${gx * 100}% ${gy * 100}%;rotate:${dir - 45}deg`;
}

export const shieldStyle = art => {
  const w = { tower: 400, buckler: 250, reflector: 360, ward: 340 }[art] ?? 330;
  return px(SHIELD[0] - w / 2, SHIELD[1] - w / 2, w);
};
