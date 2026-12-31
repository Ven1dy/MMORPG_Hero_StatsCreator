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
import { mapsReady } from './textures.js';
import { setLayer } from '../kit/dispose.js';
import { T } from '../kit/three.js';
import { breather } from '../render/breather.js';

/* Доспех грузится, только когда герой этого класса на сцене */
const ARMOR = {
  w: () => import('./warrior/index.js').then(m => m.buildWarrior),
  a: () => import('./archer/index.js').then(m => m.buildArcher),
  m: () => import('./mage/index.js').then(m => m.buildMage),
};

/* Выполнить постройку по шагам: steps - генератор, rest - пауза между шагами. Возвращает его итог */
async function finish(steps, rest) {
  for (;;) {
    const { done, value } = steps.next();
    if (done) return value;
    await rest();
  }
}

/* cls - класс, gear - вещи по слотам { q, accent }, u - величины проявления, uniforms - { t, px } сцены,
   renderer - для затенения щелей, gone() - сборку уже сменила другая. Рюкзак доспех кладет в группу с именем back */
export async function buildHero({ cls, gear, u, uniforms, renderer, gone }) {
  const shapes = warmBody(cls),
    pause = breather(),
    armor = await ARMOR[cls]();
  forgetSuits(u);
  const hero = new T.Group(),
    o = { cls, gear, u, uniforms },
    raw = await finish(armor(o), pause),
    pack = raw.getObjectByName('back');
  await shapes;
  const body = buildBody(o);
  await pause();
  pack?.removeFromParent();
  const suitOf = settleGroup(mergeByMaterial(raw)),
    trim = raw.getObjectByName('chest-trim')?.material.color;
  await pause();
  const drape = await finish(drapeOver([body, suitOf]), pause);
  await pause();
  hero.add(body, suitOf, await finish(buildCloak({ ...o, drape, trim }), pause));
  await pause();
  if (pack) {
    const merged = settleGroup(mergeByMaterial(pack));
    liftPack(merged, drape);
    hero.add(merged);
  }
  hero.userData.tick = raw.userData.tick || [];
  setLayer(hero, 1);
  await pause();
  await mapsReady();
  if (renderer) await bakeShade(renderer, hero, gone);
  return hero;
}
