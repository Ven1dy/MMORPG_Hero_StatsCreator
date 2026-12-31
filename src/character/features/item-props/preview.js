/**
 * Примерка под указателем и фокусом, запоминание героя перед нажатием.
 */
import { resetAll } from './actions.js';
import { compareHeroes, renderDiff } from './diff.js';
import { panel } from './panel-state.js';
import { calcBuild, currentBuild } from '../../rules/compare.js';
import { hero } from '../../state.js';
import { totals } from '../../totals.js';
import { $ } from '../../../core/dom.js';

/* Действия, которые меняют вещь. Остальные кнопки раздела только открывают списки */
const CHANGES = ['iq', 'wp', 'k', 'co', 'prop', 'armor', 'sx', 'propreset', 'propresetall'];

/* Герой с целыми вещами: поломка не должна попадать в сравнение */
export const wholeHero = () => (hero.dead ? calcBuild(currentBuild()) : totals);

/* Выполнить действие на копии сборки и вернуть расчет. Настоящий герой остается прежним */
function heroAfter(action) {
  const real = { ...hero };
  Object.assign(hero, structuredClone(real));
  try {
    action();
    return calcBuild(currentBuild());
  } finally {
    Object.assign(hero, real);
  }
}

/* data-say - готовая подпись; у кнопок вида вещи подпись - их текст */
const labelOf = b => b.dataset.say || b.textContent.trim();

const changeButton = t => {
  const b = t.closest?.('[data-c]');
  return b && !b.disabled && CHANGES.includes(b.dataset.c.split(':')[0]) ? b : null;
};

/* actions - действия вкладки: примерка выполняет ровно то же, что нажатие */
export function bindItemProps(actions) {
  const host = $('iprops');
  let shown = null;
  const show = b => {
    if (b === shown) return;
    shown = b;
    if (!b || b.getAttribute('aria-pressed') === 'true') return renderDiff();
    const [k, ...parts] = b.dataset.c.split(':'),
      after = heroAfter(k === 'propresetall' ? resetAll : () => actions[k](...parts));
    renderDiff({ label: labelOf(b), ...compareHeroes(wholeHero(), after) });
  };
  host.addEventListener('pointerover', e => e.pointerType !== 'touch' && show(changeButton(e.target)));
  host.addEventListener('pointerleave', () => show(null));
  host.addEventListener('focusin', e => e.target.matches(':focus-visible') && show(changeButton(e.target)));
  host.addEventListener('focusout', () => show(null));
  /* раньше общего обработчика вкладки: нужен герой до изменения */
  host.addEventListener(
    'click',
    e => {
      const b = changeButton(e.target),
        all = b?.dataset.c === 'propresetall';
      if (b && (!all || panel.confirm)) panel.pending = { before: wholeHero(), label: labelOf(b) };
      if (!all) panel.confirm = false;
      shown = null;
    },
    true,
  );
}
