/**
 * События мастерской: вкладки, поиск, запуск тестов, сброс.
 */
import { balance, overrideCount, setOverrides } from '../../../balance/overrides.js';
import { $ } from '../../../core/dom.js';
import { reducedMotion } from '../../../core/motion.js';
import { clearArena } from '../arena/playback.js';
import { renderFighters } from '../fighters/view.js';
import { renderRulebook } from '../rulebook/view.js';
import { runTests, tests } from '../tests/run.js';
import { cancelScheduledTests } from '../tests/schedule.js';
import { onFieldsChanged, workshop } from './edit.js';
import { renderWorkshop, showWorkshop } from './view.js';
import { duel, saveDuel } from '../../state.js';

/* кнопка: дождаться последней правки и записать тест в журнал */
export function runLoggedTests() {
  cancelScheduledTests();
  if (workshop.redrawTimer) {
    clearTimeout(workshop.redrawTimer);
    workshop.redrawTimer = 0;
    renderFighters();
    renderRulebook();
    clearArena();
  }
  runTests(1);
}

export function bindShop() {
  $('wq').addEventListener('input', showWorkshop);
  $('wtabs').onclick = e => {
    const b = e.target.closest('[data-tab]');
    if (!b) return;
    duel.tab = b.dataset.tab;
    $('wq').value = '';
    saveDuel();
    showWorkshop();
    $('wtabs').querySelector(`[data-tab="${duel.tab}"]`).focus({ preventScroll: true });
  };
  $('wcl').onclick = e => {
    const b = e.target.closest('[data-cl]');
    if (!b) return;
    duel.cl = b.dataset.cl;
    saveDuel();
    showWorkshop();
    $('wcl').querySelector(`[data-cl="${duel.cl}"]`).focus({ preventScroll: true });
  };
  $('dlive').onchange = e => {
    duel.live = +e.target.checked;
    saveDuel();
    if (duel.live && !tests.result) runTests();
  };
  $('drun').onclick = runLoggedTests;
  $('wup').onclick = () => $('dstage').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  $('dshop').onclick = e => {
    e.preventDefault();
    $('shop').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  };
  $('wzero').onclick = () => {
    if (workshop.undoOverrides && !overrideCount()) {
      setOverrides(workshop.undoOverrides);
      renderWorkshop();
      onFieldsChanged();
      return;
    }
    if (!overrideCount()) {
      $('wmsg').textContent = 'Все числа и так исходные.';
      return;
    }
    workshop.undoOverrides = { ...balance.overrides };
    setOverrides({});
    renderWorkshop();
    onFieldsChanged();
    $('wzero').firstChild.textContent = 'Отменить сброс';
  };
}
