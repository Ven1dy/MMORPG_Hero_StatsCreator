/**
 * Показать набор: сравнить с прошлым и перестроить только изменившееся.
 */
import { buildCloak } from './hero/cloak.js';
import { buildCompanion, buildSpirit } from './hero/companions.js';
import { buildFigure, buildModel } from './hero/figure.js';
import { placeWeapon, suitArms } from './hero/hold-weapon.js';
import { GLOWING_LOOKS, loadLook } from './hero/load-look.js';
import { dispose } from './kit/dispose.js';
import { applyQuality, paintHall } from './paint.js';
import { startBurst } from './render/burst.js';
import { compileAhead } from './render/compile.js';
import { renderOnce } from './render/loop.js';
import { skipShadow } from './render/shadow.js';
import { resize } from './render/size.js';
import { buildWeapon } from './weapons/index.js';
import { buildShield } from './weapons/shield.js';
import { buildWings } from './wings/index.js';

export const toJson = JSON.stringify;

/* Сколько мс ждать модель, прежде чем поставить на ее место картинку героя */
const MODEL_WAIT = 500;

/* Заменить часть героя: k - имя части, o - новая или null */
const putPart = (stage, k, o) => {
  dispose(stage.parts[k]);
  stage.parts[k] = o;
  if (o) {
    o.traverse(x => x.layers.set(1));
    if (stage.look?.armor && (k === 'weapon' || k === 'shield')) suitArms(o);
    stage.root.add(o);
  }
  renderOnce(stage);
};

/* То же на открытой сцене: прошлая часть стоит, пока шейдеры новой не готовы, поэтому кадры не замирают */
export async function replacePart(stage, k, o) {
  const t = (stage.partTokens[k] = (stage.partTokens[k] || 0) + 1);
  if (!o || !stage.open) return putPart(stage, k, o);
  await compileAhead(stage, o).catch(e => console.warn(e));
  if (t !== stage.partTokens[k] || stage.dead) return dispose(o);
  putPart(stage, k, o);
  placeWeapon(stage);
}

/* Загрузить картинку спутника и поставить, если выбор за это время не сменился */
export function loadCompanion(stage, z, k) {
  loadLook('p-' + z[k]).then(x => {
    if (stage.look[k] === z[k] && x[0] && !stage.dead) replacePart(stage, k, buildCompanion(stage, x, k));
  });
}

/* Показать набор. n: {cls, look, armor, color, q, weapon:{i,c,q}, shield, wings:{k,q}, spirit, cloak, pet, mount}.
   armor - вещи по слотам { q, accent } для 3D-модели; без него герой - картинка look, cloak - тоже картинка.
   Перестраивается только то, что изменилось */
export function showLook(stage, n) {
  const o = stage.look,
    z = { q: 5, ...n };
  stage.look = z;
  const ch = k => !o || toJson(o[k]) !== toJson(z[k]);
  /* armor есть - герой собирается 3D-моделью, нет - стоит картинка look */
  const model = !!z.armor,
    who = ch('cls') || !!o?.armor !== model || (!model && ch('look')),
    picture = (trans, needed = () => true) =>
      loadLook(z.look, GLOWING_LOOKS.has(z.look)).then(x => {
        if (stage.look.look === z.look && !stage.dead && x[0] && needed()) buildFigure(stage, x, z.look, trans);
      });
  let any = who;
  if (!!o?.armor !== model) resize(stage);
  if (ch('color') || !!o?.armor !== model) {
    paintHall(stage, z);
    any = true;
  }
  if (who || ch('q') || !!o?.armor !== model) applyQuality(stage, z);
  if (model && (who || ch('armor'))) {
    any = true;
    let built = false;
    const absent = () => stage.look.cls === z.cls && !(stage.figureModel && stage.figureCls === z.cls);
    buildModel(stage).then(ok => {
      built = true;
      if (!ok && stage.look === z) picture(who);
    });
    /* Шейдеры нового класса собираются секунды: до готовности модели стоит картинка, потом модель ее сменяет.
       Пока сцена не открыта, картинку показывает сама страница */
    if (who && stage.open) setTimeout(() => !built && absent() && picture(true, absent), MODEL_WAIT);
  } else if (who) {
    const t = ++stage.loadToken;
    loadLook(z.look, GLOWING_LOOKS.has(z.look)).then(x => {
      if (t !== stage.loadToken || stage.dead || !x[0]) return;
      buildFigure(stage, x, z.look, true);
    });
  }
  if (!who && !model && ch('q') && stage.figure)
    stage.figure.userData.m.forEach(m => {
      m.emissiveIntensity = 0.9 + z.q * 0.16;
      m.userData.u.uR.value = 0.12 + z.q * 0.028;
    });
  if (ch('cls') || ch('weapon')) {
    const w = z.weapon ? buildWeapon(stage.uniforms, z.cls, z.weapon.i, z.weapon.c, z.weapon.q ?? z.q) : null;
    if (w) w.userData.cls = z.cls;
    replacePart(stage, 'weapon', w);
    any = true;
    if (!who && !model && stage.figure && !!o?.weapon !== !!z.weapon)
      picture(false);
  }
  if (ch('shield')) {
    replacePart(stage, 'shield', z.shield ? buildShield(z.shield, z.q) : null);
    any = true;
  }
  if (ch('wings')) {
    const g = z.wings ? buildWings(stage.uniforms, z.wings.k, z.wings.q ?? z.q) : null;
    if (g) g.position.set(0, 2.95, -0.5);
    skipShadow(g);
    replacePart(stage, 'wings', g);
    any = true;
  }
  if (ch('spirit')) {
    replacePart(stage, 'spirit', z.spirit ? buildSpirit(stage, z.spirit) : null);
    any = true;
  }
  if (ch('cloak') || (who && !model !== !o?.armor)) {
    any = true;
    if (z.cloak && !model)
      loadLook('c-' + z.cloak).then(x => {
        if (stage.look.cloak === z.cloak && x[0] && !stage.dead)
          replacePart(stage, 'cloak', buildCloak(stage, x));
      });
    else replacePart(stage, 'cloak', null);
  }
  for (const k of ['pet', 'mount'])
    if (ch(k) || (z[k] && ch('color'))) {
      any = true;
      if (z[k]) loadCompanion(stage, z, k);
      else replacePart(stage, k, null);
    }
  placeWeapon(stage);
  if (model && !who && !ch('armor')) stage.figureLook = z.look;
  if (any && !who) startBurst(stage, 0.45);
  renderOnce(stage);
}
