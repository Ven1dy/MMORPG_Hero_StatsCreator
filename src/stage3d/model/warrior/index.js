/**
 * Доспех воина: латы паладина. Каждый слот собирается из материалов своего качества.
 */
import { addMesh } from '../../kit/shapes.js';
import { T } from '../../kit/three.js';
import { buildBracers } from './arms.js';
import { Bag } from './bag.js';
import { buildBelt } from './belt.js';
import { buildBoots } from './boots.js';
import { buildChest } from './cuirass.js';
import { buildHands } from './gauntlets.js';
import { buildHelm } from './helm.js';
import { buildLegs } from './legs.js';
import { armorSuit } from './metals.js';
import { buildPack } from './pack.js';
import { buildShoulders } from './shoulders.js';

const SLOTS = {
  head: buildHelm,
  shoulders: buildShoulders,
  chest: buildChest,
  bracers: buildBracers,
  hands: buildHands,
  belt: buildBelt,
  legs: buildLegs,
  feet: buildBoots,
  back: buildPack,
};

/* Формы слота зависят только от качества: повторная постройка берет готовые */
const ready = new Map();
const LIMIT = 60;

/* Долгие слоты (шлем, наплечники, кираса) - генераторы, их шаги отдаются наружу */
function* piece(slot, q, rich) {
  const key = slot + q;
  if (ready.has(key)) return ready.get(key);
  const bag = new Bag(rich),
    steps = SLOTS[slot](bag, { q, rich });
  if (steps?.next) yield* steps;
  yield;
  const made = yield* bag.pack();
  if (ready.size >= LIMIT) ready.delete(ready.keys().next().value);
  ready.set(key, made);
  return made;
}

/* Строит по детали за шаг, итог - группа доспеха */
export function* buildWarrior({ gear, u }) {
  const group = new T.Group();
  group.userData.tick = [];
  const pack = new T.Group();
  pack.name = 'back';
  group.add(pack);
  for (const slot of Object.keys(SLOTS)) {
    if (!gear[slot]) continue;
    const { q, accent } = gear[slot],
      mats = armorSuit(q, u, accent),
      { forms, extra } = yield* piece(slot, q, mats.tier.rich);
    for (const [mat, form] of forms) addMesh(form, mats[mat], slot === 'back' ? pack : group).name = `${slot}-${mat}`;
    for (const fn of extra) fn(group, mats, accent || mats.tier.gem);
    yield;
  }
  return group;
}
