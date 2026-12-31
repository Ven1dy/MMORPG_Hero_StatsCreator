/**
 * Нажатие на ячейку с вещью: атрибут рамки не мешает действию кнопки.
 */
import '../helpers/browser.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ACTIONS, actionOf } from '../../src/planner/events.js';
import { cellLook } from '../../src/planner/ui/icon.js';

/* data-атрибуты из разметки в том же порядке, как в element.dataset */
const datasetOf = html => Object.fromEntries([...html.matchAll(/data-(\w+)="([^"]*)"/g)].map(m => [m[1], m[2]]));

test('атрибут рамки не совпадает с именем действия', () => {
  const names = Object.keys(datasetOf(cellLook(6, ' sel')));
  assert.ok(names.length > 0);
  for (const name of names) assert.ok(!(name in ACTIONS), `data-${name} - это действие`);
});

test('нажатие на вещь выбирает ее, хотя рамка записана первой', () => {
  for (const key of ['it', 'fit', 'gw']) assert.deepEqual(actionOf(datasetOf(`${cellLook(3)} data-${key}="12"`)), [key, '12']);
});
