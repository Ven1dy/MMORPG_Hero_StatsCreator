/**
 * Сборка героя-модели: тело, доспех класса, плащ поверх него и рюкзак поверх плаща.
 */
import { buildBody, warmBody } from './body.js';
import { buildCloak } from './cloak.js';
import { drapeOver, liftPack } from './drape.js';
import { forgetSuits } from './materials.js';
import { mergeByMaterial } from './merge.js';
import { settleGroup } from './proportion.js';
import { bakeShade } from './shade.js';
import { setLayer } from '../kit/dispose.js';
import { T } from '../kit/three.js';

/* Доспех грузится, только когда герой этого класса на сцене */
const ARMOR = {
  w: () => import('./warrior/index.js').then(m => m.buildWarrior),
  a: () => import('./archer/index.js').then(m => m.buildArcher),
  m: () => import('./mage/index.js').then(m => m.buildMage),
};

/* Отдать управление браузеру, чтобы сборка не держала кадр */
const pause = () => new Promise(r => setTimeout(r, 0));

/* cls - класс, gear - вещи по слотам { q, accent }, u - величины проявления, uniforms - { t, px } сцены,
   renderer - для затенения щелей, gone() - сборку уже сменила другая. Рюкзак доспех кладет в группу с именем back */
export async function buildHero({ cls, gear, u, uniforms, renderer, gone }) {
  const armor = await ARMOR[cls]();
  await warmBody(cls, pause);
  forgetSuits(u);
  const hero = new T.Group(),
    o = { cls, gear, u, uniforms },
    body = buildBody(o),
    raw = armor(o),
    pack = raw.getObjectByName('back');
  await pause();
  pack?.removeFromParent();
  const suitOf = settleGroup(mergeByMaterial(raw)),
    trim = raw.getObjectByName('chest-trim')?.material.color;
  await pause();
  const drape = drapeOver([body, suitOf]);
  await pause();
  hero.add(body, suitOf, buildCloak({ ...o, drape, trim }));
  if (pack) {
    const merged = settleGroup(mergeByMaterial(pack));
    liftPack(merged, drape);
    hero.add(merged);
  }
  hero.userData.tick = raw.userData.tick || [];
  setLayer(hero, 1);
  await pause();
  if (renderer) await bakeShade(renderer, hero, gone);
  return hero;
}
