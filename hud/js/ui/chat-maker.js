/**
 * Форма новой вкладки чата: название и каналы. Та же форма меняет и удаляет вкладку игрока.
 */
import { h } from '../core/dom.js';
import { CHANNELS } from '../data/chat.js';
import { NAME_MAX } from '../game/chat-tabs.js';

/* save({ name, channels }), remove(), closed() */
export function createChatMaker({ save, remove, closed }) {
  const title = h('b');
  const name = h('input.maker-name', { type: 'text', maxlength: String(NAME_MAX), autocomplete: 'off', placeholder: 'Назва чату', 'aria-label': 'Назва чату' });
  const boxes = Object.entries(CHANNELS).map(([id, c]) => {
    const input = h('input', { type: 'checkbox', value: id, onchange: () => check() });
    return { input, node: h('label', { style: { color: c.color } }, input, c.name) };
  });
  const ready = h('button.is-main', {}, 'Створити');
  ready.type = 'submit';
  const drop = h('button', { onclick: () => (remove(), close()) }, 'Видалити');
  const node = h('form.maker', { hidden: true, 'aria-label': 'Вкладка чату', onsubmit: submit },
    title, name, h('fieldset', {}, h('legend', {}, 'Що показувати'), ...boxes.map(b => b.node)),
    h('div.maker-end', {}, ready, h('button', { onclick: () => close() }, 'Скасувати'), drop));

  const chosen = () => boxes.filter(b => b.input.checked).map(b => b.input.value);
  const check = () => (ready.disabled = !chosen().length);

  function open(tab) {
    title.textContent = tab ? 'Змінити чат' : 'Новий чат';
    ready.textContent = tab ? 'Зберегти' : 'Створити';
    name.value = tab?.name ?? '';
    for (const b of boxes) b.input.checked = Boolean(tab?.channels.includes(b.input.value));
    drop.hidden = !tab;
    check();
    node.hidden = false;
    name.focus({ preventScroll: true });
  }
  function close() {
    if (node.hidden) return false;
    node.hidden = true;
    closed();
    return true;
  }
  function submit(e) {
    e.preventDefault();
    save({ name: name.value, channels: chosen() });
    close();
  }
  return { node, open, close, isOpen: () => !node.hidden };
}
