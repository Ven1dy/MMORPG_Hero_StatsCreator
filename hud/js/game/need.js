/**
 * Чего требует шаг задания: умение или предмет, который надо применить.
 */
import { SKILLS } from '../data/skills.js';
import { ITEMS } from '../data/slots.js';

export function needOf(step) {
  const [kind, id] = step.on.split(':');
  if (kind === 'combo') return { id: 'frost', name: 'Вогняний дощ, потім Іній' };
  if (['cast', 'item', 'toggle'].includes(kind)) return { id, name: (SKILLS[id] ?? ITEMS[id]).name };
  return null;
}
