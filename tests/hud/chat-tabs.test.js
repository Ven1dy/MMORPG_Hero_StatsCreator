/**
 * Игровой экран, вкладки чата: игрок создает, меняет и удаляет свои, сохраненное восстанавливается, постоянные вкладки не трогаются.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { TABS } from '../../hud/js/data/chat.js';
import { NAME_MAX, TABS_MAX, createTabs } from '../../hud/js/game/chat-tabs.js';

test('новая вкладка показывает только свои каналы', () => {
  const tabs = createTabs();
  const tab = tabs.add({ name: '  Друзі ', channels: ['grp', 'trd', 'нема'] });
  assert.deepEqual([tab.name, tab.channels], ['Друзі', ['grp', 'trd']]);
  assert.ok(tabs.sees(tab.id, 'trd') && !tabs.sees(tab.id, 'dmg'));
  assert.ok(tabs.sees('all', 'sys') && !tabs.sees('all', 'dmg'));
});

test('без каналов вкладка не создается, пустое имя заменяется номером, длинное обрезается', () => {
  const tabs = createTabs();
  assert.equal(tabs.add({ name: 'Порожній', channels: [] }), null);
  assert.equal(tabs.add({ name: ' ', channels: ['gld'] }).name, 'Чат 1');
  assert.equal(tabs.add({ name: 'x'.repeat(40), channels: ['gld'] }).name.length, NAME_MAX);
});

test('вкладок не больше предела, после удаления место свободно, имена вкладок не повторяются', () => {
  const tabs = createTabs();
  const ids = Array.from({ length: TABS_MAX }, () => tabs.add({ channels: ['grp'] }).id);
  assert.ok(tabs.isFull());
  assert.equal(tabs.add({ channels: ['grp'] }), null);
  assert.ok(tabs.remove(ids[0]));
  assert.ok(!ids.includes(tabs.add({ channels: ['grp'] }).id));
  assert.equal(tabs.remove('all'), false);
  assert.equal(tabs.list().length, TABS.length + TABS_MAX);
});

test('изменения сохраняются и восстанавливаются, испорченное пропускается', () => {
  const tabs = createTabs();
  const { id } = tabs.add({ name: 'Бій', channels: ['dmg'] });
  tabs.change(id, { name: 'Бій і гурт', channels: ['dmg', 'grp'] });
  assert.equal(tabs.change(id, { name: 'Бій', channels: [] }), null);
  assert.deepEqual(createTabs(JSON.parse(JSON.stringify(tabs.saved()))).saved(), [{ name: 'Бій і гурт', channels: ['grp', 'dmg'] }]);
  for (const bad of [null, {}, 'text', [null, 5, { channels: 'grp' }]]) assert.deepEqual(createTabs(bad).saved(), []);
});
