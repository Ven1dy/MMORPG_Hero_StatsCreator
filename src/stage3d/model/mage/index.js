/**
 * Доспех мага из кода: каждый слот строится из качества своей вещи.
 */
import { T } from '../../kit/three.js';
import { keepApart } from '../merge.js';
import { addBracers } from './arms.js';
import { addBelt } from './belt.js';
import { addCrown } from './crown.js';
import { forge } from './forge.js';
import { addGloves } from './gloves.js';
import { addHood } from './hood.js';
import { addBoots, addLegs } from './legs.js';
import { addRobe } from './robe.js';
import { addSatchel } from './satchel.js';
import { addShoulders } from './shoulders.js';
import { addSkirt } from './skirt.js';
import { addSleeves } from './sleeves.js';
import { addStole } from './stole.js';
import { wardrobe } from './wardrobe.js';

/* Из каких частей собран слот */
const PARTS = {
  head: [addHood, addCrown],
  shoulders: [addShoulders],
  chest: [addRobe, addSleeves, addSkirt, addStole],
  bracers: [addBracers],
  hands: [addGloves],
  belt: [addBelt],
  legs: [addLegs],
  feet: [addBoots],
  back: [addSatchel],
};

/* Готовые формы по ключу "слот качество": цвет от них не зависит. dispose освобождает только память видеокарты,
   массивы остаются, и форма годится снова. Старые записи вытесняются */
const shapes = new Map(),
  LIMIT = 36;

function* shapeOf(slot, q) {
  const key = slot + ' ' + q;
  let s = shapes.get(key);
  if (!s) {
    const F = forge(q);
    for (const add of PARTS[slot]) {
      add(F);
      yield;
    }
    s = F.done();
  }
  shapes.delete(key);
  shapes.set(key, s);
  if (shapes.size > LIMIT) shapes.delete(shapes.keys().next().value);
  return s;
}

/* Строит по детали за шаг. gear[слот] = { q, accent }, u - величины проявления. Каждый слот - группа с его именем.
   group.userData.tick - функции движения от времени */
export function* buildMage({ gear, u }) {
  const group = new T.Group(),
    tick = [],
    sets = new Map();
  for (const slot in PARTS) {
    const item = gear[slot];
    if (!item) continue;
    const key = item.q + '|' + (item.accent || '');
    if (!sets.has(key)) sets.set(key, wardrobe(item, u));
    const mats = sets.get(key),
      box = new T.Group(),
      { parts, floats } = yield* shapeOf(slot, item.q);
    box.name = slot;
    for (const [name, g] of parts) {
      const x = new T.Mesh(g, mats[name]);
      x.renderOrder = { lace: 1, ink: 2 }[name] || 0;
      box.add(x);
    }
    for (const { geometry, at, turn, move } of floats) {
      const x = keepApart(new T.Mesh(geometry, mats.float));
      x.position.set(...at);
      x.rotation.z = turn;
      tick.push(t => move(x, t));
      box.add(x);
    }
    group.add(box);
  }
  group.userData.tick = tick;
  return group;
}
