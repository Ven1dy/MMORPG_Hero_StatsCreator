/**
 * Показать набор: сравнить с прошлым и перестроить только изменившееся.
 */
import { buildCloak } from './hero/cloak.js';
import { buildCompanion, buildSpirit } from './hero/companions.js';
import { buildFigure } from './hero/figure.js';
import { placeWeapon } from './hero/hold-weapon.js';
import { GLOWING_LOOKS, loadLook } from './hero/load-look.js';
import { dispose } from './kit/dispose.js';
import { applyQuality, paintHall } from './paint.js';
import { startBurst } from './render/burst.js';
import { renderOnce } from './render/loop.js';
import { buildWeapon } from './weapons/index.js';
import { buildShield } from './weapons/shield.js';
import { buildWings } from './wings/index.js';

export const toJson = JSON.stringify;

/* Заменить часть героя: k - имя части, o - новая или null */
export const replacePart = (stage, k, o) => {
  dispose(stage.parts[k]);
  stage.parts[k] = o;
  if (o) {
    o.traverse(x => x.layers.set(1));
    stage.root.add(o);
  }
  renderOnce(stage);
};

/* Загрузить картинку спутника и поставить, если выбор за это время не сменился */
export function loadCompanion(stage, z, k) {
  loadLook('p-' + z[k]).then(x => {
    if (stage.look[k] === z[k] && x[0] && !stage.dead) replacePart(stage, k, buildCompanion(stage, x, k));
  });
}

/* Показать набор. n: {cls, look, color, q, weapon:{i,c,q}, shield, wings:{k,q}, spirit, cloak, pet, mount}.
   Перестраивается только то, что изменилось */
export function showLook(stage, n) {
  const o = stage.look,
    z = { q: 5, ...n };
  stage.look = z;
  const ch = k => !o || toJson(o[k]) !== toJson(z[k]);
  const who = ch('cls') || ch('look');
  let any = who;
  if (ch('color')) {
    paintHall(stage, z);
    any = true;
  }
  if (who || ch('q')) applyQuality(stage, z);
  if (who) {
    const t = ++stage.loadToken;
    loadLook(z.look, GLOWING_LOOKS.has(z.look)).then(x => {
      if (t !== stage.loadToken || stage.dead || !x[0]) return;
      buildFigure(stage, x, z.look, true);
    });
  } else if (ch('q') && stage.figure)
    stage.figure.userData.m.forEach(m => {
      m.emissiveIntensity = 0.9 + z.q * 0.16;
      m.userData.u.uR.value = 0.12 + z.q * 0.028;
    });
  if (ch('cls') || ch('weapon')) {
    replacePart(
      stage,
      'weapon',
      z.weapon ? buildWeapon(stage.uniforms, z.cls, z.weapon.i, z.weapon.c, z.weapon.q ?? z.q) : null,
    );
    any = true;
    if (!who && stage.figure && !!o?.weapon !== !!z.weapon)
      loadLook(z.look, GLOWING_LOOKS.has(z.look)).then(x => {
        if (stage.look === z && x[0]) buildFigure(stage, x, z.look, false);
      });
  }
  if (ch('shield')) {
    replacePart(stage, 'shield', z.shield ? buildShield(z.shield, z.q) : null);
    any = true;
  }
  if (ch('wings')) {
    const g = z.wings ? buildWings(stage.uniforms, z.wings.k, z.wings.q ?? z.q) : null;
    if (g) g.position.set(0, 2.95, -0.5);
    replacePart(stage, 'wings', g);
    any = true;
  }
  if (ch('spirit')) {
    replacePart(stage, 'spirit', z.spirit ? buildSpirit(stage, z.spirit) : null);
    any = true;
  }
  if (ch('cloak')) {
    any = true;
    if (z.cloak)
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
  if (any && !who) startBurst(stage, 0.45);
  renderOnce(stage);
}
