/**
 * Вкладки чата без экрана: постоянные и созданные игроком. Вкладка показывает сообщения своих каналов.
 */
import { CHANNELS, TABS } from '../data/chat.js';

export const TABS_MAX = 6;
export const NAME_MAX = 14;

const known = channels => (Array.isArray(channels) ? Object.keys(CHANNELS).filter(id => channels.includes(id)) : []);

export function createTabs(saved) {
  const own = [];
  let number = 0;

  const title = (name, n) => String(name ?? '').trim().slice(0, NAME_MAX) || `Чат ${n}`;

  function add({ name, channels } = {}) {
    const list = known(channels);
    if (!list.length || own.length >= TABS_MAX) return null;
    number++;
    const tab = { id: `own-${number}`, name: title(name, number), channels: list, own: true };
    own.push(tab);
    return tab;
  }
  function change(id, { name, channels }) {
    const tab = own.find(t => t.id === id);
    const list = known(channels);
    if (!tab || !list.length) return null;
    return Object.assign(tab, { name: title(name, own.indexOf(tab) + 1), channels: list });
  }
  function remove(id) {
    const at = own.findIndex(t => t.id === id);
    if (at >= 0) own.splice(at, 1);
    return at >= 0;
  }

  if (Array.isArray(saved)) for (const tab of saved) add(tab ?? {});
  const list = () => [...TABS.map(([id, name, channels]) => ({ id, name, channels })), ...own];
  return {
    add, change, remove, list,
    isFull: () => own.length >= TABS_MAX,
    sees: (id, channel) => Boolean(list().find(t => t.id === id)?.channels.includes(channel)),
    saved: () => own.map(({ name, channels }) => ({ name, channels })),
  };
}
