/**
 * Части вокруг героя: оружие, щит, крылья, дух, питомец, скакун. Перестраивается только изменившаяся.
 */
import { buildCompanion, buildSpirit, growCompanion } from './companions.js';
import { placeArms, suitArms } from './hold-weapon.js';
import { startGrowth } from './late.js';
import { HELD, SHIELDS } from '../forge/index.js';
import { forged } from '../forge/forged.js';
import { dispose, setLayer } from '../kit/dispose.js';
import { breather } from '../render/breather.js';
import { compileAhead, uploadTextures } from '../render/compile.js';
import { HERO, markCasters } from '../render/layers.js';
import { renderOnce } from '../render/loop.js';
import { castShadows, moveShadow } from '../render/shadow.js';
import { touchFloor } from '../render/silhouette.js';
import { warm } from '../render/warm.js';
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
    castShadows(g);
    return g;
  },
  spirit: (stage, x) => buildSpirit(stage, x),
  pet: (stage, x) => buildCompanion(stage, x, 'pet'),
  mount: (stage, x) => buildCompanion(stage, x, 'mount'),
};

/* Эти части держит герой: на открытой сцене они ждут модель своего класса. До открытия они ставятся сразу,
   чтобы их шейдеры собрались вместе с остальными, место в руках они получат вместе с героем */
const IN_HANDS = ['weapon', 'shield'];

/* Из какого описания собрана часть k. Оружие и щит зависят и от класса */
export function partKey(look, k) {
  const x = look[k];
  return x ? JSON.stringify(IN_HANDS.includes(k) ? [look.cls, x] : x) : '';
}

const makePart = (stage, k) => BUILDERS[k](stage, stage.look[k], stage.look.cls);

/* Построить часть k, не останавливая кадры. Звери самые долгие, они строятся с паузами */
export const makePartSoftly = async (stage, k) =>
  k === 'pet' || k === 'mount' ? growCompanion(stage, stage.look[k], k, breather()) : makePart(stage, k);

/* Взять часть, построенную заранее в late.js, или построить. На открытой сцене возвращает обещание */
function takePart(stage, k, key) {
  const made = stage.made[k];
  delete stage.made[k];
  if (made?.key === key) return made.o;
  dispose(made?.o);
  if (!key) return null;
  return stage.open ? makePartSoftly(stage, k) : makePart(stage, k);
}

/* fresh - часть появляется впервые, на пустом месте */
function putPart(stage, k, o, fresh) {
  dispose(stage.parts[k]);
  stage.parts[k] = o;
  touchFloor(stage);
  if (o) {
    setLayer(o, HERO);
    if (k !== 'spirit') markCasters(o);
    stage.root.add(o);
    placeArms(stage);
    if (fresh && !stage.calm) startGrowth(o);
  }
  renderOnce(stage);
}

/* На открытой сцене прошлая часть стоит, пока шейдеры новой не готовы, поэтому кадры не замирают */
async function replacePart(stage, k, made) {
  const t = (stage.partTokens[k] = (stage.partTokens[k] || 0) + 1);
  if (!made || !stage.open) return putPart(stage, k, made);
  const o = await made;
  if (t !== stage.partTokens[k] || stage.dead) return dispose(o);
  const fresh = !stage.parts[k] && !IN_HANDS.includes(k);
  const moving = moveShadow(o);
  await compileAhead(stage, o)
    .then(() => moving.length && warm(stage, moving, stage.post.target, true))
    .then(() => uploadTextures(stage, o))
    .catch(e => console.warn(e));
  if (t !== stage.partTokens[k] || stage.dead) return dispose(o);
  putPart(stage, k, o, fresh);
}

/* Привести части к набору stage.look. Крылья, дух и звери ждут открытия сцены, если она не для снимков */
export function syncParts(stage) {
  const { look } = stage;
  for (const k in BUILDERS) {
    if (stage.late.has(k) && !stage.photo) continue;
    const held = IN_HANDS.includes(k),
      key = partKey(look, k);
    if (held && stage.open && stage.figureCls !== look.cls) continue;
    if (key === (stage.partKeys[k] || '')) continue;
    /* Меч воина в руках мага не показывается даже на время сборки */
    if (held && stage.parts[k] && stage.partCls !== look.cls) putPart(stage, k, null);
    stage.partKeys[k] = key;
    replacePart(stage, k, takePart(stage, k, key)).catch(e => console.warn(e));
  }
  if (stage.figureCls === look.cls) stage.partCls = look.cls;
}
