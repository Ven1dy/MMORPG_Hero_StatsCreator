/**
 * Одна ячейка панели: рисунок, клавиша, счетчик, откат по кругу и рамка готового умения.
 */
import { h, iconUrl, setText, setVar, toggle } from '../core/dom.js';
import { SCHOOLS, SKILLS } from '../data/skills.js';
import { ITEMS } from '../data/slots.js';

/* Умения, которым нужно место на земле: у них значок прицела */
const AIMED = new Set(['star-fall', 'frost', 'whirlpool']);
const AIM = '<svg viewBox="0 0 15 15" width="15" height="15" aria-hidden="true"><circle cx="7.5" cy="7.5" r="4"/><path d="M7.500 .8v3.400M7.500 10.800v3.400M.8 7.500h3.400M10.800 7.500h3.400"/></svg>';

export const infoOf = id => SKILLS[id] ?? ITEMS[id];

export function createSlot(cell, { press, hover, move }) {
  const art = h('img', { alt: '', draggable: 'false' });
  const key = h('span.slot-key', {}, cell.key);
  const count = h('span.slot-count');
  const left = h('span.slot-left');
  const veil = h('span.slot-veil', {}, left);
  const aim = h('span.slot-aim');
  aim.innerHTML = AIM;
  const node = h('button.slot', {
    onclick: () => press(slot),
    onpointerenter: () => hover(slot, true),
    onpointerleave: () => hover(slot, false),
    onfocus: () => node.matches(':focus-visible') && hover(slot, true),
    onblur: () => hover(slot, false),
    ondragstart: e => e.dataTransfer.setData('text/plain', String(slot.index)),
    ondragover: e => node.classList.contains('is-free') && e.preventDefault(),
    ondrop: e => {
      e.preventDefault();
      move(Number(e.dataTransfer.getData('text/plain')), slot.index);
    },
  }, art, h('span.slot-frame'), veil, aim, key, count);

  const slot = { node, cell, id: null, index: 0 };

  slot.put = id => {
    slot.id = id;
    const info = infoOf(id);
    node.setAttribute('aria-label', info ? `${info.name}, клавіша ${cell.key}` : `Порожня комірка ${cell.key}`);
    toggle(node, 'is-empty', !info);
    art.hidden = !info;
    if (info) art.src = iconUrl(id);
    aim.hidden = !AIMED.has(id);
    setVar(node, '--school', SKILLS[id] ? SCHOOLS[SKILLS[id].school].color : '#F1CB73');
  };

  slot.update = game => {
    const { id } = slot;
    const skill = SKILLS[id];
    const wait = skill ? game.cooldowns.get(id) : null;
    const charges = skill?.charges ? game.charges.get(id) : null;
    const closed = wait && !charges;
    toggle(veil, 'is-on', Boolean(wait));
    toggle(veil, 'is-soft', Boolean(wait && charges));
    if (wait) {
      setVar(veil, '--turn', `${(((game.now - wait.from) / (wait.until - wait.from)) * 100).toFixed(1)}%`);
      setText(left, closed ? String(Math.ceil((wait.until - game.now) / 1000)) : '');
    }
    const number = charges ?? (game.counts.has(id) ? game.counts.get(id) : '');
    setText(count, String(number));
    toggle(node, 'is-far', Boolean(skill?.range));
    toggle(node, 'is-poor', Boolean(skill && skill.mana > game.hero.mana) || number === 0);
    const combo = id === 'frost' && game.zones.has('fire') && !wait;
    const worn = game.hero.staff === id || (id === 'power-surge' && game.hero.effects.has(id)) || slot.hint;
    toggle(node, 'is-hot', Boolean(id && (combo || worn)));
    toggle(node, 'is-cast', game.cast?.id === id && id !== null);
  };
  return slot;
}
