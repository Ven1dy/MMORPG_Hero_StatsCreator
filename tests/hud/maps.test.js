/**
 * Игровой экран, варианты мини-карты: два номера, карта закрывает вид, дальние метки стоят на границе, выбор из адреса.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { createChoice } from '../../hud/js/core/choice.js';
import { MAPS } from '../../hud/js/data/maps.js';
import { leastZoom, toRim } from '../../hud/js/game/map-fit.js';

test('два варианта с номерами по порядку и разными названиями', () => {
  assert.deepEqual(MAPS.map(m => m.id), ['1', '2']);
  assert.equal(new Set(MAPS.map(m => m.name)).size, 2);
});

test('при наименьшем масштабе карта закрывает вид', () => {
  for (const m of MAPS) {
    const zoom = leastZoom(m);
    assert.ok(750 * zoom >= m.width - 1e-9 && 480 * zoom >= m.height - 1e-9, m.name);
    assert.ok(m.zoom >= zoom, `${m.name}: стартовый масштаб меньше наименьшего`);
  }
});

test('дальняя метка ставится на границу, ближняя не двигается', () => {
  const view = { width: 220, height: 220, pad: 10 };
  assert.deepEqual(toRim(30, 40, view), { x: 30, y: 40, out: false });
  assert.deepEqual(toRim(300, 400, view), { x: 60, y: 80, out: true });
  assert.deepEqual(toRim(300, 400, { ...view, box: true }), { x: 75, y: 100, out: true });
});

test('номер карты: адрес важнее сохраненного, неизвестный пропускается', () => {
  const { pick } = createChoice({ key: 'k', param: 'map', names: MAPS.map(m => m.id) });
  assert.equal(pick('', null), '1');
  assert.equal(pick('?style=square&map=2', '1'), '2');
  assert.equal(pick('?map=7', '2'), '2');
  /* Номер удаленного варианта, сохраненный раньше */
  assert.equal(pick('', '9'), '1');
});
