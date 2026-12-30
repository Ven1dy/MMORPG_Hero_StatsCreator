/**
 * Плашка «числа изменены» на вкладке героя.
 */
import { overrideCount } from './overrides.js';
import { $ } from '../core/dom.js';

/* Плашка на вкладке героя: числа изменены */
export const renderBadge = () => {
  const n = overrideCount(),
    e = $('crul');
  if (e) {
    e.hidden = !n;
    e.innerHTML = `Герой считается по твоим числам, изменено ${n}. <a href="#duel">Открыть мастерскую</a>`;
  }
};
