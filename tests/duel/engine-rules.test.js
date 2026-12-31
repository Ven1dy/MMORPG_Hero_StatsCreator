/**
 * Устройство движка: случай только от зерна, без экрана, повтор боя, журнал не влияет на исход.
 */
import { arenaFighter, CLASS_LIST } from './battle.js';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fight, fightMany, fightSteps } from '../../src/duel/engine/fight.js';
import { seededRandom } from '../../src/duel/engine/random.js';

const ENGINE = new URL('../../src/duel/engine/', import.meta.url);

/* Тексты файлов движка без комментариев */
const sources = readdirSync(ENGINE, { recursive: true })
  .filter(name => name.endsWith('.js'))
  .map(name => {
    const text = readFileSync(new URL(name.replaceAll('\\', '/'), ENGINE), 'utf8');
    return [name, text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '')];
  });

/* Запретить менять бойца: один и тот же объект идет в тысячи боев */
function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value).forEach(freeze);
  }
  return value;
}

test('в движке нет случая не от зерна, экрана, часов и памяти браузера', () => {
  assert.ok(sources.length >= 15, `прочитано файлов: ${sources.length}`);
  const banned =
    /Math\s*(\.|\[\s*['"`])\s*random|\b(document|window|globalThis|localStorage|navigator|performance|crypto|Date|setTimeout|setInterval|requestAnimationFrame)\b/;
  for (const [name, text] of sources) assert.doesNotMatch(text, banned, name);
});

test('движок не импортирует разделы с разметкой', () => {
  for (const [name, text] of sources)
    for (const [, path] of text.matchAll(/from '([^']+)'/g))
      assert.doesNotMatch(path, /features|\/ui\/|\/dom\.js|shell|state\.js|storage|stage3d/, `${name}: ${path}`);
});

test('случайные числа повторяются от зерна и лежат от 0 до 1', () => {
  const take = seed => Array.from({ length: 2000 }, seededRandom(seed));
  assert.deepEqual(take(5), take(5));
  assert.notDeepEqual(take(5), take(6));
  assert.ok(take(5).every(x => x >= 0 && x < 1));
  const mean = take(5).reduce((a, x) => a + x, 0) / 2000;
  assert.ok(Math.abs(mean - 0.5) < 0.03, `среднее ${mean}`);
});

test('тот же seed дает тот же бой, с журналом и без него', () => {
  for (const [a, b] of ['wa', 'wm', 'am', 'ww', 'aa', 'mm'])
    ['0', '1', '2', 'b'].forEach((kd, i) => {
      const [x, y] = [arenaFighter(a, kd, i), arenaFighter(b, kd, i + 1)];
      const seed = 70 + i;
      const plain = fight(x, y, seed);
      const logged = fight(x, y, seed, { log: 1 });
      const label = `${a}-${b}, ${kd}, seed ${seed}`;
      assert.deepEqual([plain.log, plain.fr], [null, null]);
      assert.ok(logged.log.length > 3 && logged.fr.length > 3, label);
      assert.deepEqual({ ...logged, log: null, fr: null }, plain, label);
      assert.deepEqual(fight(x, y, seed, { log: 1 }), logged, label);
    });
});

test('другой seed дает другой бой', () => {
  const [x, y] = [arenaFighter('w'), arenaFighter('m', '0', 2)];
  const times = new Set(Array.from({ length: 20 }, (_, i) => JSON.stringify(fight(x, y, i + 1))));
  assert.equal(times.size, 20);
});

test('бой не меняет данные бойцов', () => {
  for (const c of CLASS_LIST)
    for (const kd of ['0', '1', '2', 'b']) {
      const copy = d => ({ ...d, R: { hpr: d.R.hpr, mpr: d.R.mpr } });
      const [x, y] = [freeze(copy(arenaFighter(c, kd, 0))), freeze(copy(arenaFighter('w', 'b', 4)))];
      assert.doesNotThrow(() => fight(x, y, 3, { log: 1 }), `${c} ${kd}`);
    }
});

test('журнал идет по времени, кадры сняты каждые 0.05 с', () => {
  const r = fight(arenaFighter('a', '0', 0), arenaFighter('w', 'b', 0), 9, { log: 1 });
  assert.ok(r.log.every((e, i) => !i || e.t >= r.log[i - 1].t));
  assert.ok(r.log.every(e => (e.i === 0 || e.i === 1) && Number.isFinite(e.v) && e.t <= r.t));
  assert.ok(Math.abs(r.fr.length * 0.05 - r.t) < 1e-6);
});

test('fightMany складывает те же бои, что fight', () => {
  const [x, y] = [arenaFighter('w', '1', 1), arenaFighter('a', 'b', 3)];
  const single = Array.from({ length: 12 }, (_, i) => fight(x, y, 5 + i * 7919));
  const many = fightMany(x, y, 12, {}, 5);
  const count = who => single.filter(r => r.win === who).length;
  assert.deepEqual(many.w, [count(0), count(1), count(-1)]);
  assert.equal(many.p, (count(0) + count(-1) / 2) / 12);
  assert.ok(Math.abs(many.t - single.reduce((a, r) => a + r.t, 0) / 12) < 1e-9);
});

test('остановки fightSteps идут через каждые 5 боев и не меняют итог', () => {
  const x = freeze(arenaFighter('w')),
    y = freeze(arenaFighter('m')),
    steps = fightSteps(x, y, 12, {}, 5);
  let stops = 0,
    step = steps.next();
  for (; !step.done; step = steps.next()) {
    stops++;
    /* Посторонний бой между порциями: страница в это время работает */
    fight(y, x, 77 + stops);
  }
  assert.equal(stops, 2);
  assert.deepEqual(step.value, fightMany(x, y, 12, {}, 5));
});
