/**
 * Части вокруг героя: оружие, щит, крылья, дух, питомец, скакун. Перестраивается только изменившаяся.
 */
import { buildCompanion, buildSpirit } from './companions.js';
import { placeArms, suitArms } from './hold-weapon.js';
import { HELD, SHIELDS } from '../forge/index.js';
import { forged } from '../forge/forged.js';
import { dispose } from '../kit/dispose.js';
import { compileAhead } from '../render/compile.js';
import { renderOnce } from '../render/loop.js';
import { skipShadow } from '../render/shadow.js';
import { buildWeapon } from '../weapons/index.js';
import { buildShield } from '../weapons/shield.js';
import { buildWings } from '../wings/index.js';

/* Имя части -> постройка f(stage, x, cls), x - ее описание из набора */
const BUILDERS = {
  weapon(stage, x, cls) {
    const g = x.kind ? forged(HELD, x.kind, x.q, stage.uniforms) : buildWeapon(stage.uniforms, cls, x.i, x.c, x.q);
    suitArms(g);
    return g;
  },
  shield(stage, x) {
    const g = x.kind ? forged(SHIELDS, x.kind, x.q) : buildShield(x.c, x.q);
    suitArms(g);
    return g;
  },
  wings(stage, x) {
    const g = buildWings(stage.uniforms, x.k, x.q);
    g.position.set(0, 2.95, -0.5);
    skipShadow(g);
    return g;
  },
  spirit: (stage, x) => buildSpirit(stage, x),
  pet: (stage, x) => buildCompanion(stage, x, 'pet'),
  mount: (stage, x) => buildCompanion(stage, x, 'mount'),
};

/* Эти части держит герой: на открытой сцене они ждут модель своего класса. До открытия они ставятся сразу,
   чтобы их шейдеры собрались вместе с остальными, место в руках они получат вместе с героем */
const IN_HANDS = ['weapon', 'shield'];

function putPart(stage, k, o) {
  dispose(stage.parts[k]);
  stage.parts[k] = o;
  if (o) {
    o.traverse(x => x.layers.set(1));
    stage.root.add(o);
    placeArms(stage);
  }
  renderOnce(stage);
}

/* На открытой сцене прошлая часть стоит, пока шейдеры новой не готовы, поэтому кадры не замирают */
async function replacePart(stage, k, o) {
  const t = (stage.partTokens[k] = (stage.partTokens[k] || 0) + 1);
  if (!o || !stage.open) return putPart(stage, k, o);
  await compileAhead(stage, o).catch(e => console.warn(e));
  if (t !== stage.partTokens[k] || stage.dead) return dispose(o);
  putPart(stage, k, o);
}

/* Привести части к набору stage.look */
export function syncParts(stage) {
  const { look } = stage;
  for (const k in BUILDERS) {
    const held = IN_HANDS.includes(k),
      x = look[k],
      key = x ? JSON.stringify(held ? [look.cls, x] : x) : '';
    if (held && stage.open && stage.figureCls !== look.cls) continue;
    if (key === (stage.partKeys[k] || '')) continue;
    /* Меч воина в руках мага не показывается даже на время сборки */
    if (held && stage.parts[k] && stage.partCls !== look.cls) putPart(stage, k, null);
    stage.partKeys[k] = key;
    replacePart(stage, k, x ? BUILDERS[k](stage, x, look.cls) : null);
  }
  if (stage.figureCls === look.cls) stage.partCls = look.cls;
}
