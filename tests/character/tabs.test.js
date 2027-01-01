/**
 * Вкладки внутри раздела: открыта одна, остальные скрыты, в каталоге и советах есть все блоки.
 */
import { addElement, clearBrowser } from '../helpers/browser.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';

const { tabActions, tabsHtml } = await import('../../src/character/ui/tabs.js');
const { advisorTemplate } = await import('../../src/character/features/advisor/template.js');
const { catalogTemplate } = await import('../../src/character/features/catalog/template.js');

test('сначала открыта первая вкладка, остальные скрыты', () => {
  const html = tabsHtml('demo', 'Пример', [
    ['a', 'Первая', 'один'],
    ['b', 'Вторая', 'два'],
  ]);
  assert.match(html, /data-c="tab:demo:a" aria-pressed="true"/);
  assert.match(html, /data-c="tab:demo:b" aria-pressed="false"/);
  assert.match(html, /id="demo-a">один/);
  assert.match(html, /id="demo-b" hidden>два/);
});

test('нажатие открывает свою вкладку и не просит перерисовать экран', t => {
  const panes = ['a', 'b'].map(k => addElement(`demo-${k}`)),
    buttons = ['a', 'b'].map(k => ({
      dataset: { c: `tab:demo:${k}` },
      setAttribute(name, value) {
        this[name] = value;
      },
    }));
  t.mock.method(document, 'querySelectorAll', () => buttons);
  assert.equal(tabActions.tab('demo', 'b'), false);
  assert.deepEqual(
    panes.map(x => x.hidden),
    [true, false],
  );
  assert.deepEqual(
    buttons.map(x => x['aria-pressed']),
    [false, true],
  );
  clearBrowser();
});

test('в советах и каталоге на месте все блоки, id не повторяются', () => {
  const ids = [...(advisorTemplate + catalogTemplate).matchAll(/ id="([\w-]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ['biout', 'swmain', 'bspout', 'wgrid', 'sgrid', 'bgrid', 'co-wings', 'co-pet', 'co-mount', 'co-spirit'])
    assert.ok(ids.includes(id), id);
});
