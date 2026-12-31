/**
 * Образцы материалов доспеха: по ним шейдеры собираются, пока строится сама модель.
 */
import { windy } from '../model/cloak.js';
import { revealUniforms, wearable } from '../model/materials.js';
import { TIERS } from '../model/tiers.js';
import { T } from '../kit/three.js';

/* Свои материалы класса: набор строит функция из папки доспеха */
const OWN = {
  a: () => import('../model/archer/palette.js').then(m => m.palette),
  m: () => import('../model/mage/wardrobe.js').then(m => m.wardrobe),
};

/* Общие для классов: тело, доспех, плащ с изнанкой и каймой. Вышивка плаща есть только у дорогих качеств.
   Шейдер зависит от сторон, картинок и цвета вершин, а от рисунка поверхности нет, поэтому рисунок везде простейший */
function common(u, uniforms, cloak) {
  const make = o => wearable(new T.MeshStandardMaterial(o), u),
    wind = o => windy(make(o), uniforms.t),
    list = [make({}), make({ side: T.DoubleSide })];
  if (!cloak) return list;
  list.push(wind({}), wind({ side: T.BackSide }));
  const { rich } = TIERS[cloak.q];
  if (rich > 0) list.push(wind({ side: T.DoubleSide }));
  if (rich > 1) list.push(wind({ map: new T.Texture(), alphaTest: 0.4 }));
  return list;
}

/* Материалы, из которых будет собран герой stage.look */
export async function heroSamples(stage) {
  const { cls, armor, color } = stage.look,
    u = revealUniforms(color, 5),
    list = common(u, stage.uniforms, armor.cloak),
    worn = Object.values(armor).find(Boolean),
    own = worn && (await OWN[cls]?.());
  if (own) list.push(...Object.values(own(worn, u)).filter(m => m?.isMaterial));
  return list;
}
