/**
 * 3D-мастерская: звание по уровню, шедевры на стене, вещь на рабочем месте, наличие снимков и рисунков.
 */
import '../helpers/browser.js';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { ITEMS } from '../../src/planner/data/items.js';
import { MASTERPIECES } from '../../src/planner/data/masterpieces.js';
import { CRAFTS, TITLES } from '../../src/planner/data/professions.js';
import { titleStep, workshopLook } from '../../src/planner/features/professions/workshop-look.js';
import { fillShowcase } from '../../src/planner/rules/masterpiece.js';
import { freshState, replaceState, state } from '../../src/planner/state.js';

const file = path => existsSync(new URL('../../' + path, import.meta.url));

const masterAt = lv => {
  replaceState(freshState());
  state.show = CRAFTS.map(() => ({}));
  CRAFTS.forEach((_, k) => (state.prof[k].lv = lv));
  fillShowcase();
};

test('звание берется по уровню ремесла', () => {
  assert.deepEqual([1, 19, 20, 30, 39, 40, 50].map(titleStep), [0, 0, 1, 2, 2, 3, 4]);
});

test('на стене столько шедевров, сколько ступеней пройдено к званию', () => {
  masterAt(50);
  for (const k of [0, 1, 2])
    TITLES.forEach((t, i) => {
      const { pieces } = workshopLook(k, i);
      assert.equal(pieces.length, MASTERPIECES.length);
      assert.equal(pieces.filter(Boolean).length, i + 1, `${CRAFTS[k].n}, ${t.n}`);
    });
});

test('шедевры, которых нет, на стену не попадают и описание остается полным', () => {
  masterAt(1);
  for (const k of [0, 1, 2]) {
    const look = workshopLook(k, 4);
    assert.deepEqual(look.pieces, [null, null, null, null, null]);
    assert.ok(look.item.kind);
    assert.equal(look.item.q, TITLES[4].q);
  }
});

test('на рабочем месте последний шедевр, на будущем звании - в его качестве', () => {
  masterAt(20);
  const last = state.show[0][20];
  assert.deepEqual(workshopLook(0, 1).item, { kind: ITEMS[last.t].art, q: last.q });
  assert.deepEqual(workshopLook(0, 3).item, { kind: ITEMS[last.t].art, q: TITLES[3].q });
});

test('класс доспеха соответствует весу шедевра', () => {
  masterAt(20);
  for (const [w, cls] of ['m', 'a', 'w'].entries()) {
    state.show[1][20].w = w;
    assert.equal(workshopLook(1, 1).cls, cls);
  }
});

test('снимок есть для каждой мастерской и звания, рисунок - для каждого шедевра', () => {
  masterAt(50);
  CRAFTS.forEach((_, k) =>
    TITLES.forEach((_, i) => {
      assert.ok(file(`img/workshop/${k}-${i}.webp`), `${k}-${i}`);
      workshopLook(k, i).pieces.forEach(p => p && assert.ok(file(p.src), p.src));
    }),
  );
});
