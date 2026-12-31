/**
 * Кнопка "Посмотреть в 3D": у каждой вещи с кнопкой есть постройка модели и снимки всех качеств.
 */
import '../helpers/three.js';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import test from 'node:test';
import { heroAt, resetHero } from '../helpers/hero.js';
import { BOSS_ITEMS } from '../../src/character/data/boss-items.js';
import { COMPANIONS } from '../../src/character/data/companions.js';
import { SET_SLOTS } from '../../src/character/data/slots.js';
import { WEAPONS } from '../../src/character/data/weapons.js';
import { hero } from '../../src/character/state.js';
import { lookButton, readItem } from '../../src/item3d/button.js';
import { FORGED, BEASTS as KNOWN_BEASTS, KINDS, hasModel, suitOf } from '../../src/item3d/kinds.js';
import { bossModel, companionModel, heroModel, modelAt, plannerModel, weaponModel } from '../../src/item3d/match.js';
import { ITEMS } from '../../src/planner/data/items.js';
import { ACTIONS } from '../../src/planner/events.js';
import { SLOTS, SPECIAL_FAMILIES, ghostIcon, slotFamily } from '../../src/planner/data/slots.js';
import { BEASTS } from '../../src/stage3d/beasts/index.js';
import { FRONT, HELD } from '../../src/stage3d/forge/index.js';

const QUALITIES = Array.from({ length: 11 }, (_, q) => q);
const FILES = new Set(
  ['img/gear/icon/', 'img/hero/'].flatMap(dir => readdirSync(new URL('../../' + dir, import.meta.url)).map(name => dir + name)),
);

/* Описание есть, модель есть, на каждом качестве есть снимок и имя */
function assertLook(item, about) {
  assert.ok(item, about + ': нет модели');
  assert.ok(hasModel(item.kind), `${about}: неизвестный вид ${item.kind}`);
  for (const q of QUALITIES) {
    const { img, title, build } = modelAt(item, q);
    assert.ok(FILES.has(img), `${about}, качество ${q}: нет снимка ${img}`);
    assert.ok(title, `${about}, качество ${q}: нет имени`);
    assert.equal(build.q, q);
  }
  assert.equal(modelAt(item, item.q).title, item.name, about + ': в своем качестве должно быть имя вещи');
}

test('у каждого вида есть постройка', () => {
  for (const kind of FORGED) assert.ok(kind in HELD || kind in FRONT, kind + ': нет в кузнице');
  for (const kind of KNOWN_BEASTS) assert.ok(Object.hasOwn(BEASTS, kind), kind + ': нет зверя');
  for (const kind of KINDS)
    assert.ok(
      FORGED.includes(kind) || KNOWN_BEASTS.includes(kind) || suitOf(kind) || /^([wam]-weapon|wings[0-4]?)$/.test(kind),
      kind + ': не решено, кто строит',
    );
});

test('у каждой надетой вещи героя есть модель: класс, качество, сет, босс и обычная', () => {
  for (const cls of 'wam')
    for (const choice of [null, '0', '1', '2', 'b', 'n']) {
      resetHero({ cls });
      if (choice) for (const s of SET_SLOTS) hero.by[cls].k[s] = choice;
      if (choice === 'n') hero.by[cls].wp = -1;
      for (const q of QUALITIES)
        for (const it of heroAt(cls, 50, q).items) assertLook(heroModel(it, hero.by[cls]), `${cls} ${it.s} ${choice} q${q}`);
    }
});

test('у оружия 50 уровня, вещей с боссов и спутников есть модель', () => {
  for (const cls of 'wam') {
    WEAPONS[cls].forEach((x, i) => assertLook(weaponModel(cls, i), x[0]));
    for (const [slot, x] of Object.entries(BOSS_ITEMS[cls])) assertLook(bossModel(cls, slot, x[0]), x[0]);
  }
  for (const [slot, list] of Object.entries(COMPANIONS)) list.forEach((x, i) => assertLook(companionModel(slot, i), x[0]));
});

test('у каждой вещи планировщика есть модель, у особых - по месту', () => {
  for (const T of ITEMS) for (const q of QUALITIES) assertLook(plannerModel({ q, n: 'Вещь' }, T), T.n);
  for (const slot of SLOTS.filter(k => SPECIAL_FAMILIES.includes(slotFamily(k))))
    assertLook(plannerModel({ q: 7, n: 'Вещь' }, ITEMS[0], ghostIcon(slot)), slot);
});

test('без модели нет кнопки', () => {
  assert.equal(plannerModel({ q: 1, n: 'Вещь' }, { n: 'удочка', art: 'fishing-rod' }), null);
  assert.equal(lookButton(null), '');
});

test('кнопка хранит описание без потерь и не запускает действия планировщика', () => {
  const item = { ...weaponModel('w', 0), name: `Меч "Зари" & 'льда' <b>` },
    data = /data-look3d="([^"]*)"/.exec(lookButton(item))[1];
  assert.deepEqual(readItem({ dataset: { look3d: data } }), item);
  for (const key of ['look3d', 'look3dq', 'look3dclose']) assert.ok(!(key in ACTIONS), key);
});

test('именной вид оружия и цвет сета действуют с Legendary', () => {
  const item = weaponModel('m', 3);
  assert.equal(modelAt(item, 5).build.i, undefined);
  assert.equal(modelAt(item, 6).build.i, 3);
  assert.equal(modelAt(item, 6).title, item.name);
  assert.notEqual(modelAt(item, 5).title, item.name);
});
