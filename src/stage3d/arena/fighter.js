/**
 * Боец на арене: сборка модели, превращение в подвижную, оружие, щит и крылья.
 */
import { markSolid } from './depth.js';
import { addGlow } from '../kit/glow.js';
import { addMesh } from '../kit/shapes.js';
import { T } from '../kit/three.js';
import { dispose } from '../kit/dispose.js';
import { suitArms } from '../hero/hold-weapon.js';
import { buildHero } from '../model/index.js';
import { revealUniforms } from '../model/materials.js';
import { rigHero } from '../motion/index.js';
import { compileAhead, uploadTextures } from '../render/compile.js';
import { castShadows, skipShadow } from '../render/shadow.js';
import { buildWeapon } from '../weapons/index.js';
import { buildShield } from '../weapons/shield.js';
import { buildWings } from '../wings/index.js';

/* Часть -> постройка по ее описанию */
const PARTS = {
  weapon: (stage, x, cls) => {
    const g = buildWeapon(stage.uniforms, cls, x.i, x.c, x.q);
    suitArms(g);
    return g;
  },
  shield(stage, x) {
    const g = buildShield(x.c, x.q);
    suitArms(g);
    return g;
  },
  wings(stage, x) {
    const g = buildWings(stage.uniforms, x.k, x.q);
    g.position.set(0, 2.95, -0.5);
    skipShadow(g);
    return g;
  },
};

/* Место бойца: root ставится в точку боя, mark - круг цвета бойца под ногами */
export function makeSlot(stage, i) {
  const root = new T.Group(),
    mark = addMesh(
      new T.RingGeometry(0.98, 1.05, 72).rotateX(-Math.PI / 2),
      new T.MeshBasicMaterial({ transparent: true, opacity: 0.4, blending: T.AdditiveBlending, depthWrite: false }),
      root,
      [0, 0.015, 0],
    ),
    halo = addGlow('#fff', 3, 0.1, [0, 0.1, 0], root);
  stage.scene.add(root);
  root.visible = false;
  return { stage, i, root, mark, halo, figure: null, rig: null, look: null, want: null, parts: {}, keys: {} };
}

/* Материалы героя на арене отражают лампы слабее: так цвет вещей не выгорает */
function calmMetal(g) {
  const done = new Set();
  g.traverse(x => x.material && done.add(x.material));
  done.forEach(m => (m.envMapIntensity *= 0.72));
}

const buildParts = (stage, look, names) =>
  Object.fromEntries(names.map(k => [k, look[k] ? PARTS[k](stage, look[k], look.cls) : null]));

/* Отдать части ригу и вспомнить, что надето. Крылья отдаются только новые: rig.wear сдвигает их место к суставу груди */
function wearParts(s, parts, look) {
  Object.assign(s.parts, parts);
  s.rig.hold(s.parts.weapon, s.parts.shield, look.weapon);
  if ('wings' in parts) s.rig.wear(parts.wings);
}

const keysOf = look => ({
  body: JSON.stringify([look.cls, look.armor]),
  ...Object.fromEntries(Object.keys(PARTS).map(k => [k, JSON.stringify([look.cls, look[k]])])),
});

/* Заказать облик. Герой другого класса убирается сразу: его движения бойцу уже не подходят */
export function wantLook(s, look) {
  s.want = look;
  if (s.figure) s.figure.visible = s.look.cls === look.cls;
}

/* Одеть бойца s в заказанное. Сменились класс или доспех - новая модель, сменилась одна вещь - только она.
   До готовности нового на арене стоит прежний. Если за время постройки заказ сменился, готовое не надевается */
export async function dressFighter(s) {
  const { stage, want: look } = s,
    keys = keysOf(look),
    names = Object.keys(PARTS).filter(k => keys[k] !== s.keys[k]);
  if (stage.dead) return;
  try {
    if (keys.body !== s.keys.body || !s.rig) await newBody(s, look);
    else if (names.length) await newParts(s, look, names);
    if (stage.dead || s.want !== look) return;
    s.keys = keys;
    s.look = look;
    s.mark.material.color.set(look.color);
    s.halo.material.color.set(look.color);
    s.figure.userData.u.uC.value.set(look.color);
  } catch (e) {
    console.warn(e);
  }
}

/* Удалить модель. rig.dispose снимает вещи с рук, поэтому они удаляются отдельно */
function clear({ rig, figure, parts }) {
  rig?.dispose();
  Object.values(parts).forEach(dispose);
  dispose(figure);
}

/* renderer в buildHero не передается: затенение щелей считается для стоящего героя и в движении дает темные пятна */
async function newBody(s, look) {
  const { stage } = s,
    u = revealUniforms(look.color, look.q),
    gone = () => stage.dead || s.want !== look,
    figure = await buildHero({ cls: look.cls, gear: look.armor, u, uniforms: stage.uniforms, gone });
  if (gone()) return dispose(figure);
  castShadows(figure);
  markSolid(figure);
  calmMetal(figure);
  const next = { rig: rigHero(figure, look.cls), parts: {} };
  wearParts(next, buildParts(stage, look, Object.keys(PARTS)), look);
  figure.userData.u = u;
  await compileAhead(stage, figure);
  await uploadTextures(stage, figure);
  if (gone()) return clear({ ...next, figure });
  clear(s);
  Object.assign(s, next, { figure });
  s.root.add(figure);
  s.root.visible = true;
}

async function newParts(s, look, names) {
  const { stage } = s,
    parts = buildParts(stage, look, names),
    crate = new T.Group();
  crate.add(...Object.values(parts).filter(Boolean));
  if (crate.children.length) await compileAhead(stage, crate).then(() => uploadTextures(stage, crate));
  if (stage.dead || s.want !== look) return dispose(crate);
  const old = names.map(k => s.parts[k]);
  wearParts(s, parts, look);
  old.forEach(dispose);
}
