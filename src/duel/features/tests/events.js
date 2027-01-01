/**
 * Кнопки раздела «Проверка баланса»: вкладки, запуск тестов и журнал.
 */
import { setOverrides } from '../../../balance/overrides.js';
import { tabActions } from '../../../character/ui/tabs.js';
import { $ } from '../../../core/dom.js';
import { reducedMotion } from '../../../core/motion.js';
import { runBalanceMap } from '../balance-map/run.js';
import { onFightersChanged } from '../fighters/events.js';
import { runLoggedTests } from '../workshop/events.js';
import { renderWorkshop } from '../workshop/view.js';
import { duel } from '../../state.js';

export function bindTests() {
  $('dmany').addEventListener('click', e => {
    if (e.target.closest('[data-run]')) runLoggedTests();
  });
  $('checks-tabs').addEventListener('click', e => {
    const b = e.target.closest('[data-c]');
    if (b) tabActions.tab(...b.dataset.c.split(':').slice(1));
  });
  $('dmapgo').onclick = runBalanceMap;
  $('dlog').addEventListener('click', e => {
    const b = e.target.closest('[data-log]');
    if (!b) return;
    const x = duel.log[b.dataset.log];
    setOverrides(x.ov);
    [duel.f, duel.lv, duel.q, duel.same] = JSON.parse(JSON.stringify(x.st));
    renderWorkshop();
    onFightersChanged();
    $('dstage').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  });
}
