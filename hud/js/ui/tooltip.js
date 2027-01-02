/**
 * Подсказка над панелями: название, школа, каст, откат, мана и урон умения.
 */
import { h, seconds, spaced, toggle } from '../core/dom.js';
import { SCHOOLS, SKILLS } from '../data/skills.js';
import { infoOf } from './slot.js';

const fact = (name, value) => h('span.fact', {}, name, h('b', {}, value));

export function skillFacts(s) {
  const facts = [fact('Каст', s.cast ? `${seconds(s.cast)} с` : 'миттєво')];
  if (s.cd) facts.push(fact('Відновлення', `${s.cd / 1000} с`));
  facts.push(fact('Мана', s.mana ? spaced(s.mana) : 'без витрат'));
  if (s.hit) facts.push(fact('Шкода', `${spaced(s.hit[0])}-${spaced(s.hit[1])}${s.hits ? ` × ${s.hits}` : ''}`));
  return facts;
}

export function createTooltip(game) {
  const node = h('div.tooltip', { role: 'tooltip' });
  let slot = null;

  function show(next) {
    slot = next?.id ? next : null;
    toggle(node, 'is-on', Boolean(slot));
    if (!slot) return;
    const info = infoOf(slot.id);
    const skill = SKILLS[slot.id];
    node.replaceChildren(...[
      h('div.tooltip-head', {}, h('b', {}, info.name), skill && h('span', { style: { color: SCHOOLS[skill.school].color } }, SCHOOLS[skill.school].name), h('kbd', {}, slot.cell.key)),
      h('p', {}, info.about),
      skill && h('div.facts', {}, ...skillFacts(skill)),
      skill?.range && h('p.tooltip-bad', {}, `Ціль за ${game.dummies[game.target].far}: зараз не дістає`),
    ].filter(Boolean));
    /* Над ячейкой, но не дальше краев панелей */
    const at = slot.node.offsetLeft + slot.node.offsetWidth / 2 + slot.node.offsetParent.offsetLeft;
    node.style.left = `${at}px`;
  }
  return { node, show };
}
