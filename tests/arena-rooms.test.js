/**
 * Места боя: описания арен полны, имена форм и рисунков существуют, расстановка повторяется, старая запись открывает зал.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { DEFAULTS } from '../src/duel/state.js';
import { THEMES, themeOf } from '../src/stage3d/arena/themes/index.js';
import { row, scatter, seeded } from '../src/stage3d/arena/themes/places.js';

const text = f => readFileSync(new URL(`../src/stage3d/arena/themes/${f}.js`, import.meta.url), 'utf8');
const COLOR = /^#[0-9a-f]{6}$/;

test('у каждой арены свой id и имя, id из сохранений на месте', () => {
  assert.deepEqual(THEMES.map(t => t.id), ['hall', 'ice', 'forge', 'glade']);
  assert.equal(new Set(THEMES.map(t => t.name)).size, THEMES.length);
});

test('незнакомый или пустой id открывает зал, он же стоит по умолчанию', () => {
  for (const id of [undefined, null, '', 'нет такой']) assert.equal(themeOf(id).id, 'hall');
  assert.equal(themeOf(DEFAULTS.room).id, DEFAULTS.room);
});

test('в описании есть все поля, которые читает сцена', () => {
  for (const t of THEMES) {
    assert.match(t.color, COLOR, t.id);
    assert.match(t.fog[0], COLOR, t.id);
    assert.ok(t.fog[1] < t.fog[2], t.id);
    for (const k of ['from', 'key', 'sky', 'fill', 'back']) assert.ok(t.light[k], `${t.id} light.${k}`);
    assert.equal(t.light.back.length, 2, t.id);
    for (const k of ['room', 'main', 'side', 'tint']) assert.match(t.mirror[k], COLOR, `${t.id} mirror.${k}`);
    for (const k of ['glow', 'fire', 'floor', 'shine', 'decor', 'air']) assert.ok(k in t, `${t.id} ${k}`);
  }
});

test('формы, материалы, украшения и рисунки из описаний существуют', () => {
  const has = (file, name) => assert.match(text(file), new RegExp(`\\b${name}\\b`), `${file}: ${name}`),
    shapes = text('shapes') + text('forest-shapes');
  for (const t of THEMES) {
    for (const [shape, skin, places] of t.props ?? []) {
      assert.match(shapes, new RegExp(`\\b${shape}\\b`), `${t.id}: ${shape}`);
      assert.ok(t.skins[skin], `${t.id}: ${skin}`);
      assert.ok(places.length && places.flat(2).every(v => Number.isFinite(v)), `${t.id}: места ${shape}`);
    }
    t.decor.forEach(([name]) => has('decor', name));
    if (t.backdrop) has('backdrops', t.backdrop);
    has('floor-paint', t.floor.paint);
  }
});

test('детали не стоят между бойцами и камерой', () => {
  for (const t of THEMES)
    for (const [shape, , places] of t.props ?? [])
      for (const [x, , z] of places) assert.ok(z < -1 || Math.abs(x) > 4 || shape === 'grass', `${t.id}: ${shape} ${x} ${z}`);
});

test('расстановка зависит только от зерна', () => {
  const make = seed => scatter(seed, 20, 5, -9, -3, r => [r(2, 1)]);
  assert.deepEqual(make(3), make(3));
  assert.notDeepEqual(make(3), make(4));
  for (const [x, y, z, s] of make(3)) assert.ok(Math.abs(x) <= 5 && y === 0 && z >= -9 && z <= -3 && s >= 1 && s <= 2);
  assert.deepEqual(row(3, 2, -4).map(p => p[0]), [-2, 0, 2]);
  const r = seeded(1);
  for (let i = 0; i < 500; i++) assert.ok(r() >= 0 && r() <= 1);
});
